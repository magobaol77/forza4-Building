// Disegno condiviso tra app e print & play: faccia delle carte, icone degli effetti, pedine e dischi.
import { TERRAINS, CARDS, EFFECTS } from './engine.mjs';
import { portraitSvg } from './art.mjs';

// ---------- Icone degli effetti (tratti, colore del testo)
const FX_ICONS = {
  PESCA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 8v8M6 12h8M19 9v8m-2.5-2.5L19 17l2.5-2.5',
  ELIMINA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 9l6 6M13 9l-6 6',
  SCAMBIA: 'M4.5 11a7.5 7.5 0 0 1 13-4.5M19.5 13a7.5 7.5 0 0 1-13 4.5M18 3v4h-4M6 21v-4h4',
  RIBALTA: 'M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3',
  ABBATTI: 'M5 15h14v4H5zM7 11h10v4M9 4l6 6M15 4l-6 6',
  SPOSTA: 'M4 14h8v4H4zM4 10h8v4M15 12h7m-3-3 3 3-3 3',
  GUERRA: 'M4 4l10 10M14 14l-2 3 5 5 3-2zM20 4 10 14M10 14l2 3-5 5-3-2z',
  ORO: 'M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9zM12 8v8',
  SABOTA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 7v6M10 16v.5M18 6l4 4m0-4-4 4',
  SCRUTA: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  JOLLY: 'm12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.6z',
  WIN: 'M3 18h18M4 18 3 7l5 4 4-7 4 7 5-4-1 11',
  PLACE: 'M3 16h7v4H3zM14 16h7v4h-7zM6.5 13V5M17.5 13V5M4 8l2.5-3L9 8M15 8l2.5-3L20 8',
  MANO: 'M4 7h6v12H4zM9 5h6v12H9zM14 7h6v12h-6z',
  LAGO: 'M2 15c3-3 5 3 8 0s5 3 8 0 3-2 4-1M2 19c3-3 5 3 8 0s5 3 8 0 3-2 4-1M12 3v8m-3-3 3 3 3-3',
  ELIMINA_: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 9l6 6M13 9l-6 6',
  SCUDO: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z',
  RENDITA: 'M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9zM12 8v8M8 12h8',
};
const FX_PREFIX = [['ABBATTI', 'ABBATTI'], ['SPOSTA', 'SPOSTA'], ['DRAW_', 'PESCA'], ['ORO_', 'ORO'], ['GUERRA', 'GUERRA'], ['SPADE', 'GUERRA'], ['WIN_', 'WIN'], ['PLACE_', 'PLACE'], ['SABOTA', 'SABOTA'], ['MANO', 'MANO'], ['JOLLY', 'JOLLY'], ['LAGO', 'LAGO']];
const fxKind = (code) => (FX_PREFIX.find(([p]) => code.startsWith(p)) || [null, code.replace(/\d+$/, '')])[1];
// Icone disegnate: Pesca, Scarta, Elimina, Oro, Moneta, Sabota. Gli altri effetti restano a tratto.
const PIC = { PESCA: ['pesca', 'Pesca'], SCARTA: ['scarta', 'Scarta'], ELIMINA: ['elimina', 'Elimina'], ORO: ['oro', 'Oro'], SABOTA: ['sabota', 'Sabota'], MONETA: ['moneta', 'Moneta'] };
export const pic = (kind) => `<span class="ic ic-${PIC[kind][0]}" role="img" aria-label="${PIC[kind][1]}" title="${PIC[kind][1]}"></span>`;
const numericFx = (code) => { const m = code.match(/^(PESCA|SCARTA|ELIMINA|ORO|SABOTA)(\d)$/); return m ? [m[1], Number(m[2])] : null; };
const fxIcon = (code) => PIC[fxKind(code)] ? pic(fxKind(code)) : (FX_ICONS[fxKind(code)] ? `<svg class="fx" viewBox="0 0 24 24" aria-hidden="true"><path d="${FX_ICONS[fxKind(code)]}"/></svg>` : '');

// ---------- Faccia della carta: costo, nome e icone, illustrazione, effetto, monete
const ICON_PATHS = {
  1: 'M2 20 9 7l4 6 2-3 7 10z',
  2: 'M2 19c3-7 7-9 10-9s7 2 10 9z',
  3: 'M12 2 5 12h4l-4 6h6v4h2v-4h6l-4-6h4z',
  4: 'M11 22V11h2v11zM12 2c2.2 2.2 2.2 5.3 0 7.5-2.2-2.2-2.2-5.3 0-7.5zM7.2 6.2c2.6.9 3.8 4 3 6.6-2.6-.9-3.8-4-3-6.6zm9.6 0c.8 2.6-.4 5.7-3 6.6-.8-2.6.4-5.7 3-6.6z',
  J: 'm12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.6z',
  L: 'M2 9c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0v2.5c-1.5-2-3.5-2-6 0s-4.5 2-7 0-4.5-2-7 0zm0 6c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0v2.5c-1.5-2-3.5-2-6 0s-4.5 2-7 0-4.5-2-7 0z',
  S: 'M3 3h4l9 9-1.5 1.5L18 17l1.5-1.5L21 17l-4 4-1.5-1.5L17 18l-3.5-3.5L12 16 3 7zM21 3h-4l-5 5 2 2zM3 21l4-4-1.5-1.5L3 18z',
};
export function cardFace(key, { costLabel = null } = {}) {
  const data = CARDS[key];
  const groups = Object.entries(data.icons);
  const tile = (t, label) => `<span class="tc-tile tt${t}"><svg viewBox="0 0 24 24" role="img" aria-label="${label}"><path d="${ICON_PATHS[t]}"/></svg></span>`;
  const iconTiles = groups.map(([t, n], gi) => `${gi ? '<span class="tc-sep">/</span>' : ''}` + Array.from({ length: n }, () => tile(t, TERRAINS[t].name)).join('')).join('');
  const swordTiles = Array.from({ length: data.swords || 0 }, () => tile('S', 'Spada')).join('');
  const tiles = iconTiles && swordTiles ? `${iconTiles}<span class="tc-sep" title="oppure">o</span>${swordTiles}` : iconTiles + swordTiles;
  const shield = data.permanent && data.shields ? `<span class="tc-shield" title="Permanente: si abbatte con ${data.shields} ${data.shields === 1 ? 'spada' : 'spade'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FX_ICONS.SCUDO}"/></svg><b>${data.shields}</b></span>` : '';
  const starter = key.startsWith('s') || key.startsWith('x');
  const deck = key.startsWith('sa') ? '1' : key.startsWith('sb') ? '2' : '';
  const cost = starter ? `<span class="tc-cost starter" title="Carta del mazzo iniziale ${deck}" aria-label="Carta del mazzo iniziale ${deck}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="11" height="15" rx="2"/><rect x="4" y="6" width="11" height="15" rx="2"/></svg>${deck ? `<b class="deck-no">${deck}</b>` : ''}</span>`
    : `<span class="tc-cost" aria-label="Costo ${data.cost}">${costLabel ?? data.cost}</span>`;
  const art = data.type === 'Sabotatore' ? 'X' : groups.length ? groups[0][0] : 'S';
  const fxCode = data.effects[0] || (data.swords && !groups.length ? 'SPADE' : null);
  const text = data.text && !(data.swords && !data.effects.length && !data.permanent) ? data.text : '';
  // Effetti con un numero: solo numero e icona («2» + lingotto). Gli altri: icona e testo.
  const nums = data.effects.length ? data.effects.map(numericFx) : [null];
  // «Pesca 1 carta per ogni collina»: le icone prendono il posto delle parole.
  const each = data.effects.length === 1 && data.effects[0].match(/^(DRAW|ORO|SABOTA)_(MOUNT|HILL|FOREST|FIELD)$/);
  const land = each && { MOUNT: 1, HILL: 2, FOREST: 3, FIELD: 4 }[each[2]];
  const iconText = each ? `<span class="tc-fxrow each" title="${data.text}"><span class="tc-fxn">1${pic(each[1] === 'DRAW' ? 'PESCA' : each[1])}</span><span class="tc-per">per ogni</span>${tile(land, TERRAINS[land].name)}</span>`
    : data.effects[0] === 'WIN_GOLD' ? `<span class="tc-line" title="${data.text}">${fxIcon('WIN_GOLD')}${text.replace(/10 ori\.?/, `<b class="tc-inl">10${pic('ORO')}</b>`)}</span>` : '';
  const effects = iconText || (text && nums.every(Boolean) ? `${data.permanent ? '<span class="tc-line">Ogni tuo turno</span>' : ''}<span class="tc-fxrow" title="${data.text}">${nums.map(([kind, n]) => `<span class="tc-fxn">${n}${pic(kind)}</span>`).join('')}</span>`
    : text ? `<span class="tc-line">${fxCode ? fxIcon(fxCode) : ''}${text}</span>` : '');
  const bottom = (data.bottom || []).map((code) => `<span class="tc-bfx" title="${EFFECTS[code]?.text || ''}">${fxIcon(code)}${EFFECTS[code]?.name || code}</span>`).join('');
  const coinDiscs = Array.from({ length: data.coins }, () => '<span class="tc-coin ic-moneta"></span>').join('');
  const coins = coinDiscs || bottom ? `${coinDiscs}${bottom}` : `<span class="tc-nocoin">${data.permanent ? 'resta a tavola' : 'nessuna moneta'}</span>`;
  const portraitName = data.name.replace(/\+/g, '').trim();
  return `<span class="tc-inner">
    <span class="tc-head">${cost}<span class="tc-title"><span class="tc-name">${data.name}</span><span class="tc-icons">${tiles || `<span class="tc-special ${data.type === 'Sabotatore' ? 'junk' : ''}">${data.permanent ? 'Permanente' : data.type}</span>`}${data.permanent && tiles ? '<span class="tc-special perm">Permanente</span>' : ''}</span></span>${shield}</span>
    <span class="tc-art"><svg viewBox="0 32 200 138" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${data.name}">${portraitSvg(portraitName, art)}</svg></span>
    ${effects ? `<span class="tc-effect ${text.length > 70 ? 'long' : ''}">${effects}</span>` : ''}
    <span class="tc-coins ${bottom ? 'has-fx' : ''}" aria-label="Se la spendi: ${data.coins} monete${bottom ? ` e ${data.bottom.map((c) => EFFECTS[c]?.name).join(', ')}` : ''}">${coins}</span>
  </span>`;
}
export const frameOf = (key) => {
  const c = CARDS[key];
  if (c.type === 'Sabotatore') return 'K';
  if (c.permanent) return 'P';
  const g = Object.keys(c.icons);
  if (!g.length) return c.swords ? 'W' : 'S';
  return g.length > 1 ? 'X' : g[0];
};

// ---------- Dischi
export function discSvg(p, extra = '') {
  const cls = p === 0 ? 'ochre' : p === 1 ? 'indigo' : 'neutral';
  const label = p === 0 ? 'Disco ocra' : p === 1 ? 'Disco indaco' : 'Borgo (neutro)';
  return `<svg class="disc ${cls} ${extra}" viewBox="0 0 32 14" role="img" aria-label="${label}"><ellipse cx="16" cy="9" rx="15" ry="4.6" class="side"/><rect x="1" y="5" width="30" height="4" class="side"/><ellipse cx="16" cy="5" rx="15" ry="4.4" class="face"/></svg>`;
}

/** Pila intera in un solo disegno (v0.40): di ogni disco si vede tutto il bordo, dal fondo (sotto) alla cima (sopra). */
export function pileSvg(stack) {
  const step = Math.min(14, 54 / stack.length); // spessore: si assottiglia solo nelle pile alte
  const height = 18 + step * stack.length;
  const discs = stack.map((p, i) => {
    const cls = p === 0 ? 'ochre' : p === 1 ? 'indigo' : 'neutral';
    const top = (height - 9 - step * (i + 1)).toFixed(1);
    return `<g class="${cls}"><path class="side" d="M2 ${top}v${step.toFixed(1)}a30 8 0 0 0 60 0v-${step.toFixed(1)}z"/><ellipse class="face" cx="32" cy="${top}" rx="30" ry="8"/></g>`;
  }).join('');
  const names = stack.map((p) => (p === 0 ? 'ocra' : p === 1 ? 'indaco' : 'Borgo')).join(', ');
  return `<svg class="pile-svg" viewBox="0 0 64 ${height.toFixed(1)}" role="img" aria-label="Pila dal basso: ${names}">${discs}</svg>`;
}

// ---------- Pedine (usate dal print & play delle versioni precedenti)
const SHAPES = {
  col: 'M12 1.5a3.3 3.3 0 0 1 3.3 3.3c0 1-.4 1.9-1.1 2.5 2.9.4 6 1.6 6.9 2.7.7.8.2 1.8-.8 1.8h-3.4l3 8.2c.3.9-.3 1.8-1.2 1.8h-3.6L12 17l-3.1 4.8H5.3c-.9 0-1.5-.9-1.2-1.8l3-8.2H3.7c-1 0-1.5-1-.8-1.8.9-1.1 4-2.3 6.9-2.7-.7-.6-1.1-1.5-1.1-2.5A3.3 3.3 0 0 1 12 1.5z',
  vil: 'M12 2.2 2 10.6c-.6.5-.2 1.4.5 1.4H4v9.2c0 .5.4.8.8.8H10v-5.4h4V22h5.2c.4 0 .8-.3.8-.8V12h1.5c.7 0 1.1-.9.5-1.4L18 7.2V3.8h-2.6v1.2z',
  city: 'M2 22V8.5h2.6V5.6h2.2v2.9h2.4V5.6h2.2v2.9h1.2V3h3v1.4h-1.6V5.6h2.2v2.9h2.4V5.6h2.2v2.9H22V22h-7.2v-4.6a2.8 2.8 0 0 0-5.6 0V22z',
};
const NAMES = { col: 'Colono', vil: 'Villaggio', city: 'Città' };
export function pieceSvg(kind, p, extra = '') {
  return `<svg class="pawn ${kind} ${p === 0 ? 'ochre' : 'indigo'} ${extra}" viewBox="0 0 24 24" role="img" aria-label="${NAMES[kind]}"><path d="${SHAPES[kind]}"/></svg>`;
}

export { FX_ICONS, fxIcon, ICON_PATHS };
