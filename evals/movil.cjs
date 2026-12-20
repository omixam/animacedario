// Mobile emulation supplements tests on iOS. Run from the repository root.
const { webkit, chromium } = require('playwright-core')
const http = require('node:http')
const fs = require('node:fs')
const assert = require('node:assert/strict')

const server = http.createServer((req, res) => {
  const file = req.url === '/' ? 'docs/index.html' : req.url === '/skill/' ? 'docs/skill/index.html' : null
  if (!file) { res.writeHead(404); res.end(); return }
  res.setHeader('content-type', 'text/html; charset=utf-8')
  res.end(fs.readFileSync(file))
})

async function check(browser, url, width, height, reduce) {
  const page = await browser.newPage({
    viewport:{width,height}, screen:{width,height}, isMobile:true, hasTouch:true,
    deviceScaleFactor:2, reducedMotion:reduce ? 'reduce' : 'no-preference'
  })
  page.setDefaultTimeout(7500)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value:{writeText:async text => { window.copied = text }}})
    window.effects = new Set()
    addEventListener('pageshow', () => {
      effects.clear()
      let frames = 0
      function sample() {
        for (const animation of document.getAnimations()) {
          effects.add(animation.animationName || animation.id || '')
        }
        if (++frames < 25) requestAnimationFrame(sample)
      }
      sample()
    })
  })
  const settle = async () => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(360)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  const tap = selector => page.locator(selector).first().tap()
  const menu = page.locator('.sections a').nth(1)
  await page.goto(url)
  await settle()
  const position = await menu.boundingBox()
  const source = page.locator('.card').first()
  await source.scrollIntoViewIfNeeded()
  const rect = await source.locator('canvas').boundingBox()
  await source.press('Enter')
  const poses = await page.evaluate(() => {
    const player = document.querySelector('#demo')
    if (player.closest('dialog').clientHeight < player.clientHeight) throw Error('Ficha recortada')
    const motion = player.getAnimations().find(a => a.id === 'card-open')
    if (!motion) return null
    motion.pause()
    const sample = time => {
      motion.currentTime = time
      const r = player.getBoundingClientRect()
      return {x:r.x+r.width/2, y:r.y+r.height/2, width:r.width}
    }
    const duration = motion.effect.getTiming().duration
    return [duration, sample(0), sample(duration), sample(duration/4)]
  })
  if (reduce) assert.equal(poses, null)
  else {
    const [duration, start, end] = poses
    assert.equal(duration, 800)
    assert(Math.abs(start.x-rect.x-rect.width/2)<1 && Math.abs(start.y-rect.y-rect.height/2)<1)
    assert(Math.abs(start.width-rect.width)<1)
    assert(Math.abs(start.y-end.y)>1 || Math.abs(start.x-end.x)>1 || Math.abs(start.width-end.width)>1)
  }
  await page.keyboard.press('Escape')
  if (!reduce) {
    const [start, end] = await page.evaluate(() => {
      const player = document.querySelector('#demo')
      const motion = player.getAnimations().find(a => a.id === 'card-close')
      motion.pause()
      const sample = time => {
        motion.currentTime = time
        const r = player.getBoundingClientRect()
        return {x:r.x+r.width/2, y:r.y+r.height/2, width:r.width}
      }
      const result = [sample(0), sample(motion.effect.getTiming().duration)]
      motion.currentTime = 0
      motion.play()
      return result
    })
    for (const key of ['x','y','width']) {
      assert(Math.abs(start[key]-poses[3][key])<1, 'Salto al invertir la apertura en '+key)
      assert(Math.abs(end[key]-poses[1][key])<1, 'Cierre fuera de la tarjeta en '+key)
    }
  }
  await page.waitForFunction(() => !location.hash && !document.querySelector('dialog[open]'))
  if (!reduce) {
    // At rest the live player returns to the layout, with no change in size.
    const phaseError = await source.evaluate(button => {
      const thumb = button.querySelector('canvas')
      button.click()
      const player = document.querySelector('#demo')
      // During the loop dissolve, time is absolute rather than proportional.
      if (thumb.frameTime > thumb.frameDuration) {
        return Math.abs((thumb.frameTime-thumb.frameDuration) - (player.frameTime-player.frameDuration))
      }
      return Math.abs(thumb.frameTime / thumb.frameDuration - player.frameTime / player.frameDuration)
    })
    assert(phaseError < .001, 'La ficha ha reiniciado el movimiento')
    await page.waitForSelector('.side #demo')
    const landed = await page.locator('#demo').boundingBox()
    assert(Math.abs(landed.width-poses[2].width)<1)
    assert(Math.abs(landed.y+landed.height/2-poses[2].y)<1)
    const fullClose = await page.evaluate(() => {
      document.querySelector('.close').click()
      return document.querySelector('#demo').getAnimations().find(a => a.id === 'card-close')?.effect.getTiming().duration
    })
    assert.equal(fullClose,600)
    await page.waitForFunction(() => !location.hash && !document.querySelector('dialog[open]'))
    assert(await source.locator('canvas').isVisible())
  }
  await page.evaluate(() => scrollTo({top:0,behavior:'instant'}))
  await settle()
  assert(await page.evaluate(() => matchMedia('(pointer:coarse)').matches))
  assert(await page.locator('.card canvas').first().evaluate(canvas => {
    if (canvas.getBoundingClientRect().top >= innerHeight) return true
    return canvas.getContext('2d').getImageData(5,5,1,1).data[3] === 255
  }))
  // Tap in the extra space just above the letters.
  await page.touchscreen.tap(position.x + position.width / 2, position.y - 5)
  await page.waitForSelector('#motion')
  await settle()
  assert.deepEqual(await menu.boundingBox(), position)
  assert(await page.evaluate(() => effects.has('page-in')))
  assert.equal(await page.evaluate(() => [...effects].some(name => name.includes('current-line'))), !reduce)
  await tap('.modes button:last-of-type')
  await tap('.downloads a[href="#instalar"]')
  await page.waitForFunction(() => Math.abs(document.querySelector('#instalar').getBoundingClientRect().top) < 23)
  await tap('.agent-options label:has(input[value="cursor"])')
  assert((await page.locator('#command').innerText()).includes('--agent cursor'))
  await tap('.agent-options label:has(input[value="claude-code"])')
  assert((await page.locator('#command').innerText()).includes('--agent claude-code'))
  const copy = page.locator('#copy-command')
  await copy.scrollIntoViewIfNeeded()
  const size = () => copy.evaluate(el => [el.offsetWidth, el.offsetHeight])
  const before = await size()
  await copy.tap()
  await page.waitForFunction(() => document.querySelector('#copy-command').textContent.includes('Copiado'))
  assert.equal(await page.evaluate(() => window.copied), await page.locator('#command').textContent())
  assert(await copy.evaluate(el => el.scrollWidth <= el.clientWidth && getComputedStyle(el).whiteSpace === 'nowrap'))
  await page.waitForTimeout(250)
  assert.deepEqual(await size(), before)
  await page.goBack()
  await page.waitForFunction(() => !location.hash)
  await page.goBack()
  await page.waitForSelector('#q')
  await settle()
  await page.goForward()
  await page.waitForSelector('#motion')
  await settle()
  await tap('.sections a:first-child')
  await page.waitForSelector('#q')
  await settle()
  await tap('.chip:nth-child(2)')
  const search = page.locator('#q')
  await search.fill('cascada')
  await tap('#clear-search')
  assert.equal(await search.inputValue(), '')
  assert(await search.evaluate(el => el === document.activeElement))
  assert(await page.locator('#clear-search').isHidden())
  assert.equal(await page.locator('.chip:nth-child(2)').getAttribute('aria-pressed'), 'true')
  await search.fill('prueba')
  await search.press('Escape')
  assert.equal(await search.inputValue(), '')
  await tap('.chip:first-child')
  await tap('#q')
  await page.locator('#q').fill('clavado al bombo')
  await tap('.card:visible')
  await page.waitForSelector('dialog[open]')
  await settle()
  assert.equal(await page.locator('#term').innerText(), 'Beat sync')
  assert(await page.locator('.close').evaluate(button => {
    const style = getComputedStyle(button)
    return getComputedStyle(button.closest('dialog')).outlineStyle === 'none' &&
      button.offsetWidth >= 44 && button.offsetHeight >= 44 &&
      style.borderTopWidth === '0px' && style.boxShadow === 'none' &&
      style.outlineStyle === 'none' && style.backgroundColor === 'rgba(0, 0, 0, 0)'
  }), 'La X táctil debe aparecer sin círculo ni foco automático')
  await tap('#more')
  await settle()
  const modal = page.locator('dialog .detail')
  assert(await modal.evaluate(el => el.scrollWidth <= el.clientWidth))
  await modal.evaluate(el => { el.scrollTop = el.scrollHeight })
  const close = await page.locator('.close').boundingBox()
  assert(close.y > 0 && close.y + close.height <= height)
  assert(close.y + close.height + 5 <= (await modal.boundingBox()).y)
  const playerVisible = await page.locator('#demo').evaluate(el => {
    const player = el.getBoundingClientRect(), panel = el.closest('dialog').getBoundingClientRect()
    return player.top >= panel.top && player.bottom <= panel.bottom
  })
  await page.locator('.close').evaluate(button => {
    button.addEventListener('click', () => {
      const motion = document.querySelector('#demo').getAnimations().find(a => a.id === 'card-close')
      window.closeDuration = motion?.effect.getTiming().duration
    }, {once:true})
  })
  await page.touchscreen.tap(close.x + close.width / 2, close.y + close.height / 2)
  assert.equal(await page.evaluate(() => window.closeDuration), reduce || !playerVisible ? undefined : 600)
  await page.waitForFunction(() => !location.hash && !document.querySelector('dialog[open]'))
  assert.equal(await page.locator('#q').inputValue(), 'clavado al bombo')
  await page.goBack()
  await page.waitForSelector('#motion')
  assert.deepEqual(errors, [])
  console.log(width, height, reduce ? 'reducido' : 'normal', 'OK')
  await page.close()
}

async function test() {
  const browser = process.argv[2] === 'chrome' ? await chromium.launch({channel:'chrome'}) : await webkit.launch()
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    const url = 'http://127.0.0.1:' + server.address().port + '/'
    for (const size of [[390,844,false],[375,667,false],[844,390,false],[430,932,true],[320,568,false]]) {
      await check(browser, url, ...size)
    }
  } finally { await browser.close(); server.close() }
}
test().catch(error => { console.error(error); process.exitCode = 1 })
