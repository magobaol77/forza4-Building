"""Genera cards-data.mjs dal file Excel di progetto.

Uso: python sync_cards.py [percorso del file Excel]
Senza argomento cerca il «Mazzo di prova v*.xlsx» più recente nella cartella superiore.
Il file deve essere stato salvato da Excel o LibreOffice, così le formule hanno un valore.
Le colonne si leggono per nome d'intestazione: si possono aggiungere colonne senza rompere nulla.
"""
import json
import re
import sys
from pathlib import Path
import openpyxl

root = Path(__file__).resolve().parent

def latest_deck():
    files = sorted(root.parent.glob('Mazzo di prova v*.xlsx'),
                   key=lambda p: [int(n) for n in re.findall(r'\d+', p.stem)])
    if not files:
        sys.exit('Nessun «Mazzo di prova v*.xlsx» nella cartella superiore.')
    return files[-1]

source = Path(sys.argv[1]) if len(sys.argv) > 1 else latest_deck()
book = openpyxl.load_workbook(source, data_only=True)

def table(sheet, header_row):
    ws = book[sheet]
    heads = [ws.cell(header_row, c).value for c in range(1, ws.max_column + 1)]
    r = header_row + 1
    while ws.cell(r, 1).value not in (None, '', 'Totale'):
        yield {h: ws.cell(r, c + 1).value for c, h in enumerate(heads) if h}
        r += 1

def icons(row):
    keys = {'Montagna': '1', 'Collina': '2', 'Foresta': '3', 'Campo': '4', 'Jolly': 'J'}
    return {k: int(row[h]) for h, k in keys.items() if row.get(h)}

def header_row(sheet, first='Codice'):
    ws = book[sheet]
    return next(r for r in range(1, 10) if ws.cell(r, 1).value in (first, 'Carta'))

effects = {}
for row in table('Effetti', header_row('Effetti')):
    effects[row['Codice']] = {'name': row['Nome'], 'text': row['Testo sulla carta'], 'value': row['Valore (punti)']}

market = {}
for i, row in enumerate(table('Mercato', header_row('Mercato')), 1):
    market[f'm{i:02d}'] = {
        'name': row['Carta'], 'type': row['Tipo'], 'icons': icons(row), 'coins': int(row['Monete'] or 0),
        'cost': int(row['Costo'] or 0), 'supply': int(row['Copie'] or 1),
        'effects': [e for e in (row.get('Effetto 1'), row.get('Effetto 2')) if e],
        'bottom': [e for e in [row.get('Effetto sotto')] if e],
        'power': row.get('Testo effetto') or '',
    }

starter = {}
for i, row in enumerate(table('Mazzo iniziale', header_row('Mazzo iniziale')), 1):
    starter[f's{i:02d}'] = {
        'name': row['Carta'].split(' (')[0], 'type': 'Icone', 'icons': icons(row), 'coins': int(row['Monete'] or 0),
        'cost': 0, 'supply': int(row['Copie']), 'effects': [], 'bottom': [], 'power': '',
    }

junk = {}
if 'Sabotatori' in book.sheetnames:
    for i, row in enumerate(table('Sabotatori', header_row('Sabotatori')), 1):
        junk[f'x{i:02d}'] = {
            'name': row['Carta'], 'type': 'Sabotatore', 'icons': {}, 'coins': int(row['Monete'] or 0),
            'cost': 0, 'supply': int(row['Copie']), 'effects': [], 'bottom': [], 'power': row.get('Note') or '',
        }

out = root / 'cards-data.mjs'
with out.open('w', encoding='utf-8') as fh:
    fh.write(f'// Generato da sync_cards.py a partire da {source.name}.\n')
    fh.write('export const MARKET_CARDS = ' + json.dumps(market, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const STARTER_CARDS = ' + json.dumps(starter, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const JUNK_CARDS = ' + json.dumps(junk, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const EFFECTS = ' + json.dumps(effects, ensure_ascii=False, indent=1) + ';\n')
print(f'{source.name}: {len(market)} carte mercato ({sum(c["supply"] for c in market.values())} copie), '
      f'{len(starter)} tipi iniziali, {len(junk)} carte sabotatore, {len(effects)} effetti')
