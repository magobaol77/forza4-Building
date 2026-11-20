// Disegno condiviso tra app e print & play: faccia delle carte, icone degli effetti, pedine.
import { TERRAINS, CARDS, EFFECTS } from './engine.mjs';
import { portraitSvg } from './art.mjs';

// ---------- Icone degli effetti (tratti, colore del testo)
const FX_ICONS = {
  PESCA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 8v8M6 12h8M19 9v8m-2.5-2.5L19 17l2.5-2.5',
  ELIMINA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 9l6 6M13 9l-6 6',
  RICAMBIO: 'M4.5 11a7.5 7.5 0 0 1 13-4.5M19.5 13a7.5 7.5 0 0 1-13 4.5M18 3v4h-4M6 21v-4h4',
  RIMUOVI: 'M10 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5 20l2-9h6l2 9zM16 6h6',
  RINFORZA: 'M10 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5 20l2-9h6l2 9zM19 3v6M16 6h6',
  MUOVI: 'M8 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 20l2-9h6l2 9zM15 12h7m-3-3 3 3-3 3',
  ASSEDIO: 'M3 11l9-7 9 7v9H3zM12 8l-2 4 3 2-2 5',
  FONDAZIONE: 'M3 11l9-7 9 7v9H3zM12 10v7M8.5 13.5h7',
  ORO: 'M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9zM12 8v8',
  SABOTA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 7v6M10 16v.5M18 6l4 4m0-4-4 4',
  CARTOGRAFO: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  TRIBUTO: 'M5 7c0-1.7 3-3 7-3s7 1.3 7 3-3 3-7 3-7-1.3-7-3zM5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5',
};
const fxKind = (code) => code.replace(/\d+$/, '');
const fxIcon = (code) => `<svg class="fx" viewBox="0 0 24 24" aria-hidden="true"><path d="${FX_ICONS[fxKind(code)] || FX_ICONS.PESCA}"/></svg>`;

// ---------- Faccia della carta: costo, nome e icone, illustrazione, effetto, monete
const ICON_PATHS = {
  1: 'M2 20 9 7l4 6 2-3 7 10z',
  2: 'M2 19c3-7 7-9 10-9s7 2 10 9z',
  3: 'M12 2 5 12h4l-4 6h6v4h2v-4h6l-4-6h4z',
  4: 'M11 22V11h2v11zM12 2c2.2 2.2 2.2 5.3 0 7.5-2.2-2.2-2.2-5.3 0-7.5zM7.2 6.2c2.6.9 3.8 4 3 6.6-2.6-.9-3.8-4-3-6.6zm9.6 0c.8 2.6-.4 5.7-3 6.6-.8-2.6.4-5.7 3-6.6z',
  J: 'm12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.6z',
};
export function cardFace(key, { costLabel = null } = {}) {
  const data = CARDS[key];
  const groups = Object.entries(data.icons);
  const tiles = groups.map(([t, n], gi) => `${gi ? '<span class="tc-sep">/</span>' : ''}${Array.from({ length: n }, () =>
    `<span class="tc-tile tt${t}"><svg viewBox="0 0 24 24" role="img" aria-label="${TERRAINS[t].name}"><path d="${ICON_PATHS[t]}"/></svg></span>`).join('')}`).join('');
  const starter = key.startsWith('s') || key.startsWith('x');
  const cost = starter ? '<span class="tc-cost starter" title="Carta del mazzo iniziale" aria-label="Carta del mazzo iniziale"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="11" height="15" rx="2"/><rect x="4" y="6" width="11" height="15" rx="2"/></svg></span>'
    : `<span class="tc-cost" aria-label="Costo ${data.cost}">${costLabel ?? data.cost}</span>`;
  const art = data.type === 'Sabotatore' ? 'X' : groups.length ? groups[0][0] : 'S';
  const effects = data.effects.map((code) => `<span class="tc-line">${fxIcon(code)}<b>${EFFECTS[code]?.name || code}</b> ${EFFECTS[code]?.text || ''}</span>`).join('');
  const bottom = (data.bottom || []).map((code) => `<span class="tc-bfx" title="${EFFECTS[code]?.text || ''}">${fxIcon(code)}${EFFECTS[code]?.name || code}</span>`).join('');
  const coinDiscs = Array.from({ length: data.coins }, () => '<span class="tc-coin"></span>').join('');
  const coins = coinDiscs || bottom ? `${coinDiscs}${bottom}` : '<span class="tc-nocoin">nessuna moneta</span>';
  return `<span class="tc-inner">
    <span class="tc-head">${cost}<span class="tc-title"><span class="tc-name">${data.name}</span><span class="tc-icons">${tiles || `<span class="tc-special ${data.type === 'Sabotatore' ? 'junk' : ''}">${data.type}</span>`}</span></span></span>
    <span class="tc-art"><svg viewBox="0 32 200 138" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${data.name}">${portraitSvg(data.name, art)}</svg></span>
    ${effects ? `<span class="tc-effect">${effects}</span>` : ''}
    <span class="tc-coins ${bottom ? 'has-fx' : ''}" aria-label="Se la spendi: ${data.coins} monete${bottom ? ` e ${data.bottom.map((c) => EFFECTS[c]?.name).join(', ')}` : ''}">${coins}</span>
  </span>`;
}
export const frameOf = (key) => { if (CARDS[key].type === 'Sabotatore') return 'K'; const g = Object.keys(CARDS[key].icons); return !g.length ? 'S' : g.length > 1 ? 'X' : g[0]; };

// ---------- Pedine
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
