"""Genera cards-data.mjs dal file Excel di progetto (formato mazzo v1.24, giro di regole 1.3).

Uso: python sync_cards.py [percorso del file Excel]
Senza argomento cerca il «Mazzo di prova v*.xlsx» più recente nella cartella superiore.
Il file deve essere stato salvato da Excel o LibreOffice, così le formule hanno un valore.
Le colonne si leggono per nome d'intestazione: si possono aggiungere colonne senza rompere nulla.

- Foglio «Mazzo iniziale»: la prima tabella è il mazzo del primo giocatore, la seconda del secondo.
- Foglio «Mercato»: le righe con 0 copie restano fuori.
- Colonne numeriche: Spade, Pesca, Oro, Elimina, Scarta, Sabota, Sabota in cima. Permanente (sì) e Scudi.
- Foglio «Mazzo speciale»: permanenti e condizioni di vittoria, con Tipo, Effetto e Costo.
- «Effetto speciale»: il testo si traduce in un codice del motore (tabella SPECIAL qui sotto).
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

# Testo dell'effetto speciale → codice del motore (si cerca la prima frase che compare nel testo).
SPECIAL = [
    ('borgo dove vuoi', 'BORGO_ANY'), ('borgo su un territorio vuoto', 'BORGO'), ('borgo sopra', 'BORGO_TOP'),
    ('che ne ha uno solo', 'ABBATTI_SOLO'), ('senza nessun disco sopra', 'ABBATTI_SOLO'),
    ('scarta 1 carta', 'SCARTA1'), ('scarta 2 carte', 'SCARTA2'),
    ('oro per ogni campo', 'ORO_FIELD'), ('sabota 1 per ogni montagna', 'SABOTA_MOUNT'),
    ('pesca 1 carta per ogni collina', 'DRAW_HILL'),
    ('sul bordo', 'DRAW_EDGE'),
    ('adiacente a un lago', 'DRAW_LAKE'),
    ('pesca 1 carta per ogni montagna', 'DRAW_MOUNT'),
    ('oro per ogni collina', 'ORO_HILL'),
    ('oro per ogni foresta', 'ORO_FOREST'),
    ('guarda le prime 3', 'SCRUTA'),
    ('3 icone identiche', 'LAGO_ICONS'),
    ('sul lago', 'LAGO'),
    ('montagna come jolly', 'JOLLY1'), ('collina come jolly', 'JOLLY2'), ('foresta come jolly', 'JOLLY3'),
    ('grano come jolly', 'JOLLY4'), ('campo come jolly', 'JOLLY4'),
    ('seconda posizione', 'SCAMBIA'),
    ('disco avversario', 'SPOSTA_OPP'),
    ('sposta 1 tuo disco', 'SPOSTA'),
    ('ribalta', 'RIBALTA'),
    ('rimuovi 1 disco in cima', 'ABBATTI'),
    ('metti 1 disco in un territorio', 'RINFORZA1'), ('metti 2 dischi', 'RINFORZA2'), ('metti 3 dischi', 'RINFORZA3'),
    ('7 ori', 'WIN_TRIS7'),
    ('vincere con un tris', 'WIN_TRIS'), ('hai un tris', 'WIN_TRIS'),
    ('vinci la partita', 'WIN_NOW'), ('tutti i laghi', 'WIN_LAKES'), ('per ciascuno dei quattro terreni', 'WIN_FOUR'), ('pila di almeno 3', 'WIN_TOWERS'),
    ('ogni tuo turno: pesca 1', 'PESCA1'), ('ogni tuo turno: oro 1', 'ORO1'),
    ('agli angoli', 'WIN_CORNERS'), ('3 angoli', 'WIN_CORNERS'),
    ('connesse', 'WIN_CONN4'), ('connessi', 'WIN_CONN4'),
    ('stessa tipologia', 'WIN_SAME3'),
    ('siano montagne', 'PLACE_MONT'), ('siano colline', 'PLACE_HILL'),
    ('bordi opposti', 'PLACE_EDGE'), ('terreni diversi', 'PLACE_DIFF'), ('2 piazzamenti ma salti', 'PLACE_ANY'),
    ('ottieni 1 oro', 'ORO1'),  # dopo «oro per ogni …», che hanno la precedenza
]
NUMERIC = [('Pesca', 'PESCA'), ('Oro', 'ORO'), ('Elimina', 'ELIMINA'), ('Scarta', 'SCARTA'), ('Sabota', 'SABOTA'), ('Sabota in cima', 'SABOTA_TOP')]
NAMES = {'DRAW_HILL': 'Pesca', 'DRAW_EDGE': 'Pesca', 'DRAW_LAKE': 'Pesca', 'LAGO_ICONS': 'Lago', 'SPOSTA_OPP': 'Sposta',
         'RINFORZA1': 'Rinforza 1', 'RINFORZA2': 'Rinforza 2', 'RINFORZA3': 'Rinforza 3', 'WIN_TRIS7': 'Vittoria', 'DRAW_MOUNT': 'Pesca', 'ORO_HILL': 'Oro', 'ORO_FOREST': 'Oro', 'ORO_FIELD': 'Oro', 'SABOTA_MOUNT': 'Sabota', 'SCARTA1': 'Scarta', 'ABBATTI_SOLO': 'Abbatti', 'SCARTA2': 'Scarta', 'BORGO': 'Borgo', 'BORGO_TOP': 'Borgo', 'BORGO_ANY': 'Borgo',
         'SCRUTA': 'Scruta', 'LAGO': 'Pescatore', 'SCAMBIA': 'Scambia', 'SPOSTA': 'Sposta', 'RIBALTA': 'Ribalta',
         'ABBATTI': 'Abbatti', 'WIN_TRIS': 'Vittoria', 'WIN_CORNERS': 'Vittoria', 'WIN_CONN4': 'Vittoria', 'WIN_SAME3': 'Vittoria', 'WIN_LAKES': 'Vittoria', 'WIN_NOW': 'Vittoria', 'WIN_FOUR': 'Vittoria', 'WIN_TOWERS': 'Vittoria',
         'PLACE_MONT': 'Doppio piazzamento', 'PLACE_HILL': 'Doppio piazzamento', 'PLACE_EDGE': 'Doppio piazzamento', 'PLACE_DIFF': 'Doppio piazzamento', 'PLACE_ANY': 'Doppio piazzamento'}

def clean(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip()
def num(value):
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return 0
def special_code(text, card):
    low = clean(text).lower()
    for phrase, code in SPECIAL:
        if phrase in low:
            return code
    sys.exit(f'Effetto speciale non riconosciuto per «{card}»: «{text}». Aggiungilo a SPECIAL in sync_cards.py.')

def tables(sheet):
    """Tutte le tabelle di un foglio: righe dopo un'intestazione che inizia con «Carta»."""
    ws = book[sheet]
    r = 1
    while r <= ws.max_row:
        if ws.cell(r, 1).value == 'Carta':
            heads = [ws.cell(r, c).value for c in range(1, ws.max_column + 1)]
            rows = []
            r += 1
            while r <= ws.max_row and ws.cell(r, 1).value not in (None, '', 'Totale'):
                rows.append({h: ws.cell(r, c + 1).value for c, h in enumerate(heads) if h})
                r += 1
            yield rows
        r += 1

def icons(row):
    keys = {'Montagna': '1', 'Collina': '2', 'Foresta': '3', 'Campo': '4', 'Jolly': 'J', 'Lago': 'L'}
    return {k: num(row.get(h)) for h, k in keys.items() if num(row.get(h))}

effects = {}
def card_from(row, starter=False):
    name = clean(row['Carta'])
    codes = [f'{code}{num(row.get(col))}' for col, code in NUMERIC if num(row.get(col))]
    lake = re.search(r'(\d+)\s+icon[ae]\s+lago', clean(row.get('Effetto speciale')).lower())
    if row.get('Effetto speciale') and not lake:
        codes.append(special_code(row['Effetto speciale'], name))
    for code in codes:
        base = re.sub(r'\d+$', '', code)
        n = re.search(r'(\d+)$', code)
        label = NAMES.get(code) or {'PESCA': 'Pesca', 'ORO': 'Oro', 'ELIMINA': 'Elimina', 'SCARTA': 'Scarta', 'SABOTA': 'Sabota', 'SABOTA_TOP': 'Sabota in cima'}.get(base, code)
        effects.setdefault(code, {'name': f'{label} {n.group(1)}' if n and base in ('PESCA', 'ORO', 'ELIMINA', 'SCARTA', 'SABOTA', 'SABOTA_TOP') else label})
    ic = icons(row)
    if lake:
        ic['L'] = int(lake.group(1))  # icona Lago: si usa solo sui laghi
    swords = num(row.get('Spade'))
    permanent = clean(row.get('Permanente')).lower() in ('sì', 'si', 'x', 'yes')
    kind = clean(row.get('Tipo')) or ('Icone' if ic else 'Speciale')
    if (not ic and not swords and not permanent) or (codes and not permanent):
        kind = 'Speciale'  # una carta con effetto si gioca: le sue icone Jolly diventano un bonus del turno
    text = clean(row.get('Testo carta')) or clean(row.get('Effetto speciale'))
    value = row.get('Valore carta')
    return {
        'name': name, 'type': kind, 'icons': ic, 'swords': swords, 'coins': num(row.get('Monete')),
        'cost': 0 if starter else num(row.get('Costo')), 'supply': num(row.get('Copie')),
        'effects': codes, 'permanent': permanent, 'shields': num(row.get('Scudi')) if permanent else 0,
        'text': text, 'value': round(value, 2) if isinstance(value, (int, float)) else None,
    }

starter, decks = {}, [[], []]
for side, rows in enumerate(list(tables('Mazzo iniziale'))[:2]):
    for row in rows:
        card = card_from(row, starter=True)
        if not card['supply']:
            continue
        key = f"s{'ab'[side]}{len(decks[side]) + 1:02d}"
        starter[key] = card
        decks[side].append(key)

market = {}
for row in next(tables('Mercato')):
    if not row.get('Carta') or not num(row.get('Copie')):
        continue
    market[f'm{len(market) + 1:02d}'] = card_from(row)

# Mazzo speciale (mazzo v1.24): permanenti e condizioni di vittoria. Non entrano nel mercato né nei mazzi.
special = {}
if 'Mazzo speciale' in book.sheetnames:
    for row in next(tables('Mazzo speciale')):
        if not row.get('Carta'):
            continue
        name, text = clean(row['Carta']), clean(row.get('Effetto'))
        code = special_code(text, name)
        effects.setdefault(code, {'name': NAMES.get(code) or {'PESCA1': 'Pesca 1', 'ORO1': 'Oro 1'}.get(code, code)})
        special[f'p{len(special) + 1:02d}'] = {
            'name': name, 'type': 'Speciale', 'icons': {}, 'swords': 0, 'coins': 0, 'cost': num(row.get('Costo')), 'supply': 1,
            'effects': [code], 'permanent': True, 'shields': 0, 'special': True, 'kind': clean(row.get('Tipo')), 'text': text, 'value': None,
        }

junk = {}
if 'Sabotatori' in book.sheetnames:
    for i, row in enumerate(next(tables('Sabotatori')), 1):
        junk[f'x{i:02d}'] = {'name': row['Carta'], 'type': 'Sabotatore', 'icons': {}, 'swords': 0, 'coins': num(row.get('Monete')),
                             'cost': 0, 'supply': num(row.get('Copie')), 'effects': [], 'permanent': False, 'shields': 0,
                             'text': 'Non fa nulla: occupa un posto nella mano.', 'value': -1}

out = root / 'cards-data.mjs'
with out.open('w', encoding='utf-8') as fh:
    fh.write(f'// Generato da sync_cards.py a partire da {source.name}.\n')
    fh.write('export const MARKET_CARDS = ' + json.dumps(market, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const STARTER_CARDS = ' + json.dumps(starter, ensure_ascii=False, indent=1) + ';\n')
    fh.write('// Mazzo del primo giocatore e mazzo del secondo giocatore.\n')
    fh.write('export const STARTER_DECKS = ' + json.dumps(decks, ensure_ascii=False) + ';\n')
    fh.write('export const JUNK_CARDS = ' + json.dumps(junk, ensure_ascii=False, indent=1) + ';\n')
    fh.write('// Mazzo speciale: 3 carte scoperte a inizio partita, pool comune.\n')
    fh.write('export const SPECIAL_CARDS = ' + json.dumps(special, ensure_ascii=False, indent=1) + ';\n')
    fh.write('export const EFFECTS = ' + json.dumps(effects, ensure_ascii=False, indent=1) + ';\n')
count = lambda keys: sum(starter[k]['supply'] for k in keys)
print(f'{source.name}: {len(market)} carte mercato ({sum(c["supply"] for c in market.values())} copie, '
      f'{sum(1 for c in market.values() if c["permanent"])} permanenti), mazzi iniziali da {count(decks[0])} e {count(decks[1])} carte')
