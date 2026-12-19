"""Preparar pruebas ciegas y resumir observaciones humanas de un cliente."""
import argparse
import csv
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('accion', choices=['preparar', 'evaluar'])
parser.add_argument('archivo', type=Path)
args = parser.parse_args()
with Path(__file__).with_name('casos.csv').open(encoding='utf8') as f:
    cases = list(csv.DictReader(f, delimiter='|'))
expected = {r['id']: r for r in cases}
modes = {'aprender', 'crear', 'refinar', 'revisar', 'ninguno'}
assert len(expected) == len(cases) and {r['modo'] for r in cases} == modes
fields = ['id', 'contexto', 'peticion', 'activada', 'modo', 'cumple', 'evidencia']
if args.accion == 'preparar':
    with args.archivo.open('x', encoding='utf8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fields, extrasaction='ignore')
        writer.writeheader()
        for case in cases:
            writer.writerow({**case, 'modo': ''})
    print(f'{len(cases)} casos en {args.archivo}')
    raise SystemExit

seen, fp, fn, wrong, failed = set(), [], [], [], []
observed = classified = graded = 0
with args.archivo.open(encoding='utf-8-sig', newline='') as f:
    reader = csv.DictReader(f)
    if reader.fieldnames != fields:
        parser.error('Columnas incorrectas. Usa una hoja generada con preparar.')
    for row in reader:
        key = row['id']
        case = expected.get(key)
        if not case or key in seen or any(row[k] != case[k] for k in ('contexto','peticion')):
            parser.error(f'Caso desconocido, duplicado o cambiado {key}')
        seen.add(key)
        active, mode, ok = (row[k] for k in fields[3:6])
        if active not in ('si','no','') or ok not in ('si','no','') or mode not in modes | {''}:
            parser.error(f'Anotación inválida en {key}')
        if (active or mode or ok) and not row['evidencia']:
            parser.error(f'Falta evidencia en {key}')
        if active:
            observed += 1
            if (active == 'si') != (case['modo'] != 'ninguno'):
                (fp if active == 'si' else fn).append(key)
        if mode:
            classified += 1
            if mode != case['modo']:
                wrong.append(key)
        if ok:
            graded += 1
            if ok == 'no':
                failed.append(key)
print(args.archivo.stem, f'· {len(cases)} casos')
print(f'Activación observable en {observed}. Falsos positivos {fp}. Falsos negativos {fn}.')
print(f'Modo correcto en {classified-len(wrong)}/{classified}. Revisar {wrong}.')
print(f'Criterio cumplido en {graded-len(failed)}/{graded}. Revisar {failed}.')
