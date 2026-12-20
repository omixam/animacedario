// Desde la raíz, con Chrome y playwright-core. Genera las dos portadas sociales.
const {chromium} = require('playwright-core')
const {pathToFileURL} = require('node:url')

async function render() {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const page = await browser.newPage({viewport:{width:1200,height:630}})
    await page.goto(pathToFileURL('web/index.html').href)
    for (const skill of [false,true]) {
      await page.setContent(`<!doctype html><meta charset="utf-8"><style>
        @font-face{font-family:OpenMono;src:url(fonts/OpenMono-Regular-latin.woff2)}
        @font-face{font-family:OpenMono;font-weight:600;src:url(fonts/OpenMono-SemiBold-latin.woff2)}
        body{margin:0;background:#faf9f6;color:#26241f;font:40px OpenMono;text-align:center}
        main{display:flex;align-items:center;justify-content:space-between;margin:117px auto 62px;width:940px}
        h1{font:600 137px/1.16 OpenMono;letter-spacing:-.055em;margin:0 0 16px}
        p{margin:0;color:#69665f;letter-spacing:-.035em}
        </style><main></main><h1>Animacedario</h1><p>${skill?'Una skill para animar en castellano':'Diccionario visual de animación'}</p>`)
      await page.evaluate(async reverse=>{
        const frames=[0,.12,.29,.49,.69,.86,1]
        if(reverse) frames.reverse()
        for(const t of frames) {
          const rays=Array.from({length:12},(_,i)=>
            `<rect x="15.7" y="${9*t}" width="4.6" height="${14-9*t}" rx="2.3" transform="rotate(${i*30} 18 18)"/>`).join('')
          document.querySelector('main').insertAdjacentHTML('beforeend',
            `<svg width="124" height="124" viewBox="0 0 36 36" fill="currentColor">${rays}<circle cx="18" cy="18" r="${11*t}"/></svg>`)
        }
        await document.fonts.ready
        if([...document.fonts].some(f=>f.status!=='loaded')) throw Error('OpenMono no disponible')
      },skill)
      await page.screenshot({path:skill?'web/social-skill.png':'web/social.png'})
    }
  } finally {await browser.close()}
}
render().catch(err=>{console.error(err);process.exitCode=1})
