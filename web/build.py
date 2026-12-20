from pathlib import Path
import base64, json, re, zipfile
base=Path(__file__).resolve().parent
skill=base.parent/'animacedario'
assert (skill/'SKILL.md').read_text().splitlines()[1] == f'name: {skill.name}'
items=[]
fields = {
    'tiempo':'Tiempo y curvas', 'interfaz':'Interfaz', 'grafismo':'Texto y grafismo',
    'tradicional':'Animación tradicional', 'fisica':'Física', 'componentes':'Componentes',
    'letra':'Tipografía', 'vector':'Grafismo y SVG', 'espacio':'3D y cámara',
    'generativa':'Generativa', 'montaje':'Montaje y sonido'
}
for name, field in fields.items():
    for line in (skill/'references'/f'{name}.md').read_text().splitlines():
        if line.startswith('| ') and 'Cómo lo dirías' not in line:
            cues,term,desc=map(str.strip,line.strip('|').split('|'))
            en,es=term.split(' · ')
            slug=re.sub('[^a-z0-9]+','-',en.lower()).strip('-')
            items.append(dict(en=en,es=es,cues=cues,desc=desc,slug=slug,field=field))
# Keep canvas scene IDs stable when editing or reordering the tables.
index=base/'scenes.txt'
order=index.read_text().splitlines()
by_id={item['slug']:item for item in items}
assert len(items)==len(by_id) and len(set(order))==len(order) and set(order)==by_id.keys()
assert all(len(item['cues'].split(', ')) >= 10 for item in items)
scenes = '\n'.join((base/name).read_text() for name in ['draw.js','lessons.js'])
prompts=(base/'prompts.txt').read_text().splitlines()
assert len(prompts)==len(order)
for slug,prompt in zip(order,prompts):
    by_id[slug]['prompt']=prompt
def payload(rows):
    return json.dumps(rows,ensure_ascii=False).replace('<',r'\u003c')

html=(base/'index.html').read_text().replace('/*DATA*/',payload([by_id[k] for k in order])).replace('/*SCENES*/',scenes).replace('/*AUDIO*/',(base/'audio.js').read_text()).replace('/*COMMON*/',(base/'common.js').read_text()).replace('/*APP*/',(base/'app.js').read_text())
html=html.replace('/*MOTION*/',(base/'motion.css').read_text()).replace('/*UI*/',(base/'motion.js').read_text())
fonts=base/'fonts'
for weight in ['Regular','SemiBold']:
    source=(fonts/f'OpenMono-{weight}-latin.woff2').read_bytes()
    html=html.replace(f'__FONT_{weight}__',base64.b64encode(source).decode('ascii'))
html=html.replace('/*FONT_LICENSE*/','/* OpenMono — https://openmono.com/\n'+(fonts/'OFL.txt').read_text()+' */')
(skill/'assets'/'diccionario.html').write_text(html)
# Only ship the public files, with stable timestamps across builds.
guides = ['direccion','criterio','analisis','composicion','tecnologias','correcciones','revision']
files = ['SKILL.md', 'agents/openai.yaml', 'assets/diccionario.html',
         *(f'references/{name}.md' for name in [*fields, *guides])]
with zipfile.ZipFile(base.parent/'animacedario.zip','w') as z:
    for name in files:
        entry = zipfile.ZipInfo(f'{skill.name}/{name}')
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        z.writestr(entry, (skill/name).read_bytes(), compress_type=zipfile.ZIP_DEFLATED)

# GitHub Pages serves docs/. The standalone edition keeps working from file://.
site = base.parent / 'docs'
(site / 'skill').mkdir(parents=True, exist_ok=True)
(site / '.nojekyll').touch()
(site / 'CNAME').write_text('animacedario.com\n')
(site / 'animacedario.zip').write_bytes((base.parent / 'animacedario.zip').read_bytes())
(site / 'diccionario.html').write_text(html)

head, body = html.split('<header>', 1)
header, dictionary = body.split('</header>', 1)
logo = header.split('<nav>')[1].split('<div class="tools')[0]
tools = '<div class="tools' + header.split('<div class="tools')[1].split('</nav>')[0]
repo = 'https://github.com/omixam/animacedario'
favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">' + ''.join(
    f'<rect x="15.7" width="4.6" height="14" rx="2.3" transform="rotate({a} 18 18)" fill="#393731"/>'
    for a in range(0, 360, 30)) + '</svg>'
(site / 'favicon.svg').write_text(favicon)
for is_skill in (False, True):
    prefix = '../' if is_skill else './'
    active = ' aria-current="page"'
    description = ('Aprende, crea, refina y revisa animaciones con tus palabras. Instala Animacedario en Codex, Cursor o Claude Code.'
                   if is_skill else 'Explora 200 animaciones interactivas en castellano. Aprende sus nombres técnicos, ajusta el movimiento y copia el prompt.')
    meta = f'<meta name="description" content="{description}"><link rel="icon" href="{prefix}favicon.svg">'
    canonical = 'https://animacedario.com/' + ('skill/' if is_skill else '')
    meta += f'<link rel="canonical" href="{canonical}">'
    title = 'La skill de Animacedario · Instalación y descarga' if is_skill else 'Animacedario · Diccionario visual de animación'
    cover = 'social-skill.png' if is_skill else 'social.png'
    (site / cover).write_bytes((base / cover).read_bytes())
    image = 'https://animacedario.com/' + cover
    alt = ('Animacedario. Un círculo se convierte en el asterisco de la skill.' if is_skill
           else 'Animacedario. El asterisco del diccionario se convierte en un círculo.')
    tags = dict(title=title, description=description, image=image)
    gif = cover.replace('.png', '.gif')
    (site / gif).write_bytes((base / gif).read_bytes())
    for prop, value in dict(title=title, description=description, site_name='Animacedario',
                            type='website', locale='es_ES', url=canonical).items():
        meta += f'<meta property="og:{prop}" content="{value}">'
    # Cada imagen lleva sus propias propiedades. La animada tiene prioridad.
    for filename, mime, label in [
        (gif, 'image/gif', 'Animacedario. El asterisco se convierte en un círculo y vuelve a abrirse.'),
        (cover, 'image/png', alt),
    ]:
        meta += f'<meta property="og:image" content="https://animacedario.com/{filename}">'
        for key, value in dict(type=mime, width=1200, height=630, alt=label).items():
            meta += f'<meta property="og:image:{key}" content="{value}">'
    for name, value in {**tags, 'card':'summary_large_image', 'image:alt':alt}.items():
        meta += f'<meta name="twitter:{name}" content="{value}">'
    top = head.replace('<style>',meta+'<style>').replace('</style>',(base/'site.css').read_text()+'</style>')
    if is_skill:
        top = top.replace('Animacedario · Diccionario visual de animación',title)
    marker = '<span class="current-line" aria-hidden="true"></span>'
    nav = f'''<header><nav aria-label="Principal">
    <a class="brand" href="{prefix}">{logo}</a>
    <div class="sections">
      <a href="{prefix}"{'' if is_skill else active}>Diccionario{'' if is_skill else marker}</a>
      <a href="{prefix}skill/"{active if is_skill else ''}>Skill{marker if is_skill else ''}</a>
      <a href="{repo}">GitHub ↗</a>
    </div>
{'' if is_skill else tools}
    </nav></header>'''
    footer = f'''<footer class="site-footer">
      <a href="https://github.com/omixam">Animacedario por Máximo Gavete</a>
      <a href="{prefix}diccionario.html" download>Diccionario HTML ↓</a>
      <a href="{prefix}animacedario.zip" download>Skill ZIP ↓</a>
      <a href="{repo}/issues">Sugerir un término ↗</a>
    </footer>'''
    if is_skill:
        js = '\n'.join((base/name).read_text() for name in ['draw.js','common.js','motion.js','skill.js'])
        page = (base/'skill.html').read_text() + footer + '<script>\n' + js + '\n</script></html>'
    else:
        page = dictionary.replace('</main>', '</main>'+footer, 1)
    target = site/'skill' if is_skill else site
    (target/'index.html').write_text(top+nav+page)
