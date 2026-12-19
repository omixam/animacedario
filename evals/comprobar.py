"""Verifica el contenido que reciben la web, la descarga y los agentes."""
import json
import re
import unicodedata
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
skill = root/'animacedario'
docs = root/'docs'
html = (skill/'assets/diccionario.html').read_text()
assert html == (docs/'diccionario.html').read_text()
pages = [html, (docs/'index.html').read_text()]
for page in pages:
    assert not any(token in page for token in ('/*DATA*/', '/*EXTENDED*/', '/*APP*/'))
    for name in ('data', 'extended'):
        assert page.split(f'const {name}=',1)[1].splitlines()[0] == html.split(f'const {name}=',1)[1].splitlines()[0]

def rows(name):
    return json.JSONDecoder().raw_decode(html.split(f'const {name}=',1)[1])[0]

gallery, extra = rows('data'), rows('extended')
catalog = gallery + extra
assert len(gallery) == 96 and len(extra) == 104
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
