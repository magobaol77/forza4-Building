"""Genera cards-data.mjs dal file Excel di progetto (formato mazzo v1.5 CR2bis, regole 1.2).

Uso: python sync_cards.py [percorso del file Excel]
Senza argomento cerca il «Mazzo di prova v*.xlsx» più recente nella cartella superiore.
Il file deve essere stato salvato da Excel o LibreOffice, così le formule hanno un valore.
Le colonne si leggono per nome d'intestazione: si possono aggiungere colonne senza rompere nulla.

Mazzi iniziali (asimmetrici):
  - foglio «Mazzo iniziale»: la prima tabella è il mazzo del primo giocatore, la seconda del secondo;
  - le carte del Mercato con effetto «Speciale Iniz A…» vanno nel mazzo del primo giocatore,
    quelle «Speciale Iniz B…» nel mazzo del secondo, e non entrano nel mercato.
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

# Codici del foglio → parole chiave del motore.
CODES = {
    'speciale iniz a1': 'DRAW_HILL', 'speciale iniz a2': 'DRAW_EDGE', 'speciale iniz a3': 'DRAW_MOUNT',
    'speciale iniz b1': 'ORO_HILL', 'speciale iniz b2': 'ORO_FOREST',
    'pesca1': 'PESCA1', 'pesca2': 'PESCA2', 'pesca3': 'PESCA3', 'pesca1-3': 'SCRUTA',
    'guerra': 'GUERRA', 'guerra imminente': 'GUERRA_IMM', 'upcoming war': 'GUERRA_IMM',
    'oro 1': 'ORO1', 'oro 2': 'ORO2', 'oro 3': 'ORO3',
    'rimuovi1': 'ELIMINA1', 'rimuovi2': 'ELIMINA2',
    'jolly grano': 'JOLLY4', 'jolly foresta': 'JOLLY3', 'jolly collina': 'JOLLY2', 'jolly montagna': 'JOLLY1',
    'muovi 1': 'SCAMBIA', 'muovi 2': 'SPOSTA', 'flip': 'RIBALTA', 'remove': 'ABBATTI',
    'win 1': 'WIN_MONT', 'win 2': 'WIN_HILL', 'win 3': 'WIN_EDGE',
    'sabotatore 1': 'SABOTA1', 'sabotatore 2': 'SABOTA2', 'sabotatore 1+': 'SABOTA_TOP1', 'sabotatore 2+': 'SABOTA_TOP2',
    'place 1': 'PLACE_MONT', 'place 2': 'PLACE_HILL', 'place 3': 'PLACE_EDGE', 'place 4': 'PLACE_DIFF',
    'mano a 6': 'MANO6', 'rendita 1 oro': 'RENDITA',
}
NAMES = {
    'DRAW': 'Pesca', 'ORO_': 'Oro', 'PESCA': 'Pesca', 'SCRUTA': 'Scruta', 'GUERRA_IMM': 'Guerra imminente', 'GUERRA': 'Guerra',
    'ORO': 'Oro', 'ELIMINA': 'Elimina', 'JOLLY': 'Jolly', 'SCAMBIA': 'Scambia', 'SPOSTA': 'Sposta', 'RIBALTA': 'Ribalta',
    'ABBATTI': 'Abbatti', 'WIN': 'Vittoria', 'SABOTA_TOP': 'Sabota', 'SABOTA': 'Sabota', 'PLACE': 'Doppio piazzamento',
    'MANO6': 'Mano a 6', 'RENDITA': 'Rendita',
}
def norm(code):
    if not code:
        return None
    key = re.sub(r'\s+', ' ', str(code).strip().lower())
    if key not in CODES:
        sys.exit(f'Codice effetto sconosciuto nel foglio: «{code}». Aggiungilo a CODES in sync_cards.py.')
    return CODES[key]
def display_name(code):
    for prefix, name in NAMES.items():
        if code.startswith(prefix):
            n = re.search(r'(\d)$', code)
            return f'{name} {n.group(1)}' if n and prefix in ('PESCA', 'ORO', 'ELIMINA', 'SABOTA', 'SABOTA_TOP') else name
    return code
def clean(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip()
def num(value):
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return 0

def tables(sheet):
    """Tutte le tabelle di un foglio: righe dopo un'intestazione che inizia con «Carta» o «Codice»."""
    ws = book[sheet]
    r = 1
    while r <= ws.max_row:
        if ws.cell(r, 1).value in ('Carta', 'Codice'):
            heads = [ws.cell(r, c).value for c in range(1, ws.max_column + 1)]
            rows = []
            r += 1
            while r <= ws.max_row and ws.cell(r, 1).value not in (None, '', 'Totale'):
                rows.append({h: ws.cell(r, c + 1).value for c, h in enumerate(heads) if h})
                r += 1
            yield rows
        r += 1

def icons(row):
    keys = {'Montagna': '1', 'Collina': '2', 'Foresta': '3', 'Campo': '4', 'Jolly': 'J'}
    return {k: num(row[h]) for h, k in keys.items() if num(row.get(h))}

effects = {}
for row in next(tables('Effetti')):
    code = norm(row['Codice'])
    value = row.get('Valore (punti)')
    effects[code] = {'name': display_name(code), 'text': clean(row['Testo sulla carta']),
                     'value': value if isinstance(value, (int, float)) else None}

market, starter = {}, {}
decks = [[], []]
for row in next(tables('Mercato')):
    codes = [norm(e) for e in (row.get('Effetto 1'), row.get('Effetto 2')) if e]
    card = {
        'name': clean(row['Carta']), 'type': row['Tipo'], 'icons': icons(row), 'coins': num(row['Monete']),
        'cost': num(row['Costo']), 'supply': num(row['Copie']) or 1,
        'effects': codes, 'bottom': [norm(e) for e in [row.get('Effetto sotto')] if e],
    }
    if codes and (codes[0].startswith('DRAW_') or codes[0] in ('ORO_HILL', 'ORO_FOREST')):
        side = 0 if codes[0].startswith('DRAW_') else 1
        key = f"s{'ab'[side]}{len(decks[side]) + 1:02d}"
        starter[key] = {**card, 'cost': 0}
        decks[side].append(key)
    else:
        market[f'm{len(market) + 1:02d}'] = card

for side, rows in enumerate(list(tables('Mazzo iniziale'))[:2]):
    for row in rows:
        key = f"s{'ab'[side]}{len(decks[side]) + 1:02d}"
        starter[key] = {'name': clean(row['Carta']), 'type': 'Icone', 'icons': icons(row), 'coins': num(row['Monete']),
                        'cost': 0, 'supply': num(row['Copie']) or 1, 'effects': [], 'bottom': []}
        decks[side].append(key)

junk = {}
if 'Sabotatori' in book.sheetnames:
    for i, row in enumerate(next(tables('Sabotatori')), 1):
        junk[f'x{i:02d}'] = {'name': row['Carta'], 'type': 'Sabotatore', 'icons': {}, 'coins': num(row['Monete']),
                             'cost': 0, 'supply': num(row['Copie']), 'effects': [], 'bottom': []}

out = root / 'cards-data.mjs'
with out.open('w', encoding='utf-8') as fh:
    fh.write(f'// Generato da sync_cards.py a partire da {source.name}.\n')
    fh.write('export const MARKET_CARDS = ' + json.dumps(market, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const STARTER_CARDS = ' + json.dumps(starter, ensure_ascii=False, indent=1) + ';\n')
    fh.write('// Mazzo del primo giocatore e mazzo del secondo giocatore.\n')
    fh.write('export const STARTER_DECKS = ' + json.dumps(decks, ensure_ascii=False) + ';\n')
    fh.write('export const JUNK_CARDS = ' + json.dumps(junk, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const EFFECTS = ' + json.dumps(effects, ensure_ascii=False, indent=1) + ';\n')
count = lambda keys: sum(starter[k]['supply'] for k in keys)
print(f'{source.name}: {len(market)} carte mercato ({sum(c["supply"] for c in market.values())} copie), '
      f'mazzi iniziali da {count(decks[0])} e {count(decks[1])} carte, {len(junk)} sabotatori, {len(effects)} effetti')
