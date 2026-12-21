"""Verifica el contenido que reciben la web, la descarga y los agentes."""
import json
import re
import unicodedata
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
skill = root/'animacedario'
docs = root/'docs'
assert (docs/'CNAME').read_text().strip() == 'animacedario.com'
for path in ('', 'skill/'):
    head = (docs/path/'index.html').read_text().split('</head>')[0]
    assert f'<link rel="canonical" href="https://animacedario.com/{path}">' in head
    cover = 'social-skill.png' if path else 'social.png'
    assert re.findall(r'<meta property="og:image" content="([^"]+)"', head) == [f'https://animacedario.com/{cover}']
    assert '<meta property="og:image:type" content="image/png">' in head
    alt = 'Animacedario. ' + ('Una skill para animar en castellano.' if path else 'Diccionario visual de animación.')
    assert f'<meta property="og:image:alt" content="{alt}">' in head
    assert f'<meta name="twitter:image:alt" content="{alt}">' in head
    assert f'<meta name="twitter:image" content="https://animacedario.com/{cover}">' in head
    assert (docs/cover).read_bytes() == (root/'web'/cover).read_bytes()
html = (skill/'assets/diccionario.html').read_text()
assert html == (docs/'diccionario.html').read_text()
pages = [html, (docs/'index.html').read_text()]
for page in pages:
    assert not any(token in page for token in ('/*DATA*/', '/*AUDIO*/', '/*SCENES*/', '/*COMMON*/', '/*APP*/'))
    assert page.split('const data=',1)[1].splitlines()[0] == html.split('const data=',1)[1].splitlines()[0]

def rows(name):
    return json.JSONDecoder().raw_decode(html.split(f'const {name}=',1)[1])[0]

catalog = gallery = rows('data')
assert len(gallery) == len({row['prompt'] for row in gallery}) == 200
assert [r['slug'] for r in gallery] == (root/'web/scenes.txt').read_text().splitlines()
assert [r['prompt'] for r in gallery] == (root/'web/prompts.txt').read_text().splitlines()
assert len({r['field'] for r in catalog}) == 11
assert len({r['slug'] for r in catalog}) == 200
phrases = set()
for row in catalog:
    cues = row['cues'].split(', ')
    assert len(cues) == 10 and all(cues), row['slug']
    for cue in cues:
        key = ''.join(c for c in unicodedata.normalize('NFD',cue.casefold()) if not unicodedata.combining(c))
        assert key not in phrases, cue
        phrases.add(key)
assert len(phrases) == 2000
for link in re.findall(r'\]\(([^)]+)\)', (skill/'SKILL.md').read_text()):
    assert link.startswith('https://') or (skill/link).is_file(), link
assert (docs/'animacedario.zip').read_bytes() == (root/'animacedario.zip').read_bytes()
with zipfile.ZipFile(root/'animacedario.zip') as archive:
    wanted = {p.relative_to(root).as_posix() for p in skill.rglob('*') if p.is_file() and not p.name.startswith('.')}
    assert set(archive.namelist()) == wanted
    for name in wanted:
        assert archive.read(name) == (root/name).read_bytes(), name
print(f'{len(catalog)} conceptos · {len(phrases)} expresiones · {len(gallery)} escenas · {len(wanted)} archivos en el ZIP')
