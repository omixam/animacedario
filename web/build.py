from pathlib import Path
import base64, json, re, zipfile
base=Path(__file__).resolve().parent
skill=base.parent/'vocabulario-animacion'
items=[]
for name in ['tiempo','interfaz','grafismo']:
    for line in (skill/'references'/f'{name}.md').read_text().splitlines():
        if line.startswith('| ') and 'Cómo lo dirías' not in line:
            cues,term,desc=map(str.strip,line.strip('|').split('|'))
            en,es=term.split(' · ')
            slug=re.sub('[^a-z0-9]+','-',en.lower()).strip('-')
            items.append(dict(en=en,es=es,cues=cues,desc=desc,slug=slug))
# Keep canvas scene IDs stable when editing or reordering the tables.
index=base/'scenes.txt'
order=index.read_text().splitlines()
by_id={item['slug']:item for item in items}
assert len(items)==len(by_id)==len(order)==96 and set(order)==set(by_id), 'Revisar escenas y fichas'
prompts=(base/'prompts.txt').read_text().splitlines()
assert len(prompts)==len(order)
for slug,prompt in zip(order,prompts):
    by_id[slug]['prompt']=prompt
html=(base/'index.html').read_text().replace('/*DATA*/',json.dumps([by_id[k] for k in order],ensure_ascii=False)).replace('/*SCENES*/',(base/'draw.js').read_text()).replace('/*APP*/',(base/'app.js').read_text())
fonts=base/'fonts'
for weight in ['Regular','SemiBold']:
    source=(fonts/f'OpenMono-{weight}-latin.woff2').read_bytes()
    html=html.replace(f'__FONT_{weight}__',base64.b64encode(source).decode('ascii'))
html=html.replace('/*FONT_LICENSE*/','/* OpenMono — https://openmono.com/\n'+(fonts/'OFL.txt').read_text()+' */')
(skill/'assets'/'diccionario.html').write_text(html)
# Only ship the public files, with stable timestamps across builds.
files = ['SKILL.md', 'agents/openai.yaml', 'assets/diccionario.html',
         'references/direccion.md', 'references/grafismo.md',
         'references/interfaz.md', 'references/tiempo.md']
with zipfile.ZipFile(base.parent/'vocabulario-animacion.zip','w') as z:
    for name in files:
        entry = zipfile.ZipInfo(f'{skill.name}/{name}')
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        z.writestr(entry, (skill/name).read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
