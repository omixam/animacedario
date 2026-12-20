// Desde la raíz, con Chrome y playwright-core. Genera las dos portadas sociales.
const {chromium} = require('playwright-core')
const {pathToFileURL} = require('node:url')

const {execFileSync} = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

async function render() {
  const browser = await chromium.launch({channel:'chrome'})
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'animacedario-'))
  try {
    // node web/social.cjs --mp4 ruta-de-salida.mp4
    const video = process.argv[2]==='--mp4'
    if (video && !process.argv[3]) throw Error('Falta la ruta de salida del MP4')
    const page = await browser.newPage({viewport:{width:1200,height:video?675:630},deviceScaleFactor:video?1.6:1})
    await page.goto(pathToFileURL('web/index.html').href)
    const animated = video || process.argv.includes('--gif')
    for (const skill of (video?[false]:[false,true])) {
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
      const name=skill?'web/social-skill':'web/social'
      if (!animated) {
        await page.screenshot({path:name+'.png'})
        continue
      }
      await page.evaluate(()=>{
        const row=document.querySelector('main')
        const mark=row.querySelector('svg')
        row.replaceChildren(mark)
        row.style.cssText='width:208px;margin:68px auto 27px'
        mark.style.cssText='width:208px;height:208px;overflow:visible'
      })
      if (video) await page.addStyleTag({content:'body{padding-top:22px}'})
      // Muestreo determinista a 50 fps. Pausas en ambas poses y una sola sobreextensión.
      for(let i=0;i<140;i++){
        const ms=i*20
        const smooth=x=>x*x*(3-2*x)
        let t=0
        if(ms>=520 && ms<1080) t=smooth((ms-520)/560)
        else if(ms>=1080 && ms<1580) t=1
        else if(ms>=1580 && ms<2300){
          const x=(ms-1580)/720
          t=(1-x)**2*(1+2*x-9*x*x)
        }
        await page.evaluate(t=>{
          const svg=document.querySelector('main svg')
          for(const ray of svg.querySelectorAll('rect')){
            ray.setAttribute('y',9*t)
            ray.setAttribute('height',14-9*t)
          }
          svg.querySelector('circle').setAttribute('r',11*Math.max(0,1-(1-t)**2))
        },t)
        const file=path.join(dir,i+'.png')
        if(i>0 && (ms<=520 || (ms>1080 && ms<=1580) || ms>=2300))
          fs.copyFileSync(path.join(dir,ms>=1080 && ms<=1580?'54.png':'0.png'),file)
        else await page.screenshot({path:file})
      }
      if (video) {
        execFileSync('ffmpeg',['-loglevel','error','-n','-stream_loop','1','-framerate','50',
          '-i',path.join(dir,'%d.png'),'-frames:v','280','-c:v','libx264','-preset','medium',
          '-crf','15','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709',
          '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',process.argv[3]])
        continue
      }
      execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','50','-i',path.join(dir,'%d.png'),
        '-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
        '-loop','0',name+'.gif'])

    }
  } finally {await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
}
render().catch(err=>{console.error(err);process.exitCode=1})
