import { MARKET_CARDS, STARTER_CARDS, STARTER_DECKS, JUNK_CARDS, EFFECTS } from './cards-data.mjs';

// Regole 1.2 (pile di dischi) · mazzo v1.5 CR2bis
export const GRID = [
  [1, 1, 0, 1, 1],
  [3, 2, 3, 4, 4],
  [2, 0, 0, 4, 2],
  [3, 2, 3, 4, 4],
  [2, 3, 2, 3, 2],
];

export const TERRAINS = {
  0: { name: 'Lago', icon: '≈', className: 'lake' },
  1: { name: 'Montagna', icon: '▲', className: 'mountain' },
  2: { name: 'Collina', icon: '◒', className: 'hill' },
  3: { name: 'Foresta', icon: '♠', className: 'forest' },
  4: { name: 'Campo', icon: '✦', className: 'field' },
  J: { name: 'Jolly', icon: '★', className: 'jolly' },
};

export const CARDS = { ...STARTER_CARDS, ...MARKET_CARDS, ...JUNK_CARDS };
export const JUNK_KEY = Object.keys(JUNK_CARDS)[0] || null;
export { EFFECTS, STARTER_DECKS };
export const MARKET_KEYS = Object.keys(MARKET_CARDS);
export const DISCS = 15;
export const LAKE_COST = 3;
export const HAND_SIZE = 5;
export const MARKET_SIZE = 5;
export const REFRESH_COST = 1;
export const PLAYER_NAMES = ['Ocra', 'Indaco'];
// Oro iniziale [primo giocatore, secondo giocatore] e carte della prima mano.
export const START_ORO = [0, 2];
export const FIRST_HAND = [4, 5];

// Condizioni di vittoria alternative (carte M48-M50): servono per il player aid.
export const WIN_CODES = ['WIN_MONT', 'WIN_HILL', 'WIN_EDGE'];
export const WIN_TEXT = {
  WIN_MONT: 'Tris che contiene una Montagna',
  WIN_HILL: 'Tris che contiene una Collina',
  WIN_EDGE: 'Catena ortogonale tra due bordi opposti',
};

// ---------- Geometria: tutte le file di 4 (anche attraverso i laghi, che si possono occupare) e i tris
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function segments(length) {
  const out = [];
  for (const [dr, dc] of DIRECTIONS) {
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        const cells = Array.from({ length }, (_, i) => [r + i * dr, c + i * dc]);
        if (cells.every(([rr, cc]) => rr >= 0 && rr < 5 && cc >= 0 && cc < 5)) out.push(cells.map(([rr, cc]) => rr * 5 + cc));
      }
    }
  }
  return out;
}
export const LINES = segments(4);
export const TRIS = segments(3);

export const terrainAt = (index) => GRID[Math.floor(index / 5)][index % 5];
export const isLake = (index) => terrainAt(index) === 0;
export const coordOf = (index) => `${'ABCDE'[index % 5]}${Math.floor(index / 5) + 1}`;
const rowOf = (i) => Math.floor(i / 5);
const colOf = (i) => i % 5;
export const isEdge = (i) => rowOf(i) === 0 || rowOf(i) === 4 || colOf(i) === 0 || colOf(i) === 4;
export const oppositeEdges = (a, b) => (rowOf(a) === 0 && rowOf(b) === 4) || (rowOf(a) === 4 && rowOf(b) === 0)
  || (colOf(a) === 0 && colOf(b) === 4) || (colOf(a) === 4 && colOf(b) === 0);
export function neighbors(index) {
  const r = rowOf(index), c = colOf(index);
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([rr, cc]) => rr >= 0 && rr < 5 && cc >= 0 && cc < 5)
    .map(([rr, cc]) => rr * 5 + cc);
}

// ---------- Pile e controllo: controlla il territorio chi ha il disco in cima
export const emptyCell = () => ({ stack: [] });
export const topOf = (cell) => (cell && cell.stack.length ? cell.stack[cell.stack.length - 1] : null);
export const controller = topOf;
export const discsOnBoard = (board, p) => board.reduce((sum, cell) => sum + cell.stack.filter((o) => o === p).length, 0);
export const reserveLeft = (board, p) => DISCS - discsOnBoard(board, p);
export const controlledCount = (board, p) => board.filter((cell) => topOf(cell) === p).length;
/** Costo in icone del prossimo disco: tanti quanti i dischi dopo il piazzamento; nel lago sempre 3 Jolly. */
export const placeCost = (board, index) => (isLake(index) ? LAKE_COST : board[index].stack.length + 1);
export const canStack = (board, index) => !isLake(index) || board[index].stack.length === 0;

// ---------- Vittoria
export function fourInRow(board, p) { return LINES.find((line) => line.every((i) => topOf(board[i]) === p)) || null; }
export function trisWith(board, p, terrain) {
  return TRIS.find((t) => t.every((i) => topOf(board[i]) === p) && t.some((i) => terrainAt(i) === terrain)) || null;
}
export function edgeChain(board, p) {
  const mine = (i) => topOf(board[i]) === p;
  for (const [starts, goal] of [[[0, 1, 2, 3, 4], (i) => rowOf(i) === 4], [[0, 5, 10, 15, 20], (i) => colOf(i) === 4]]) {
    const seen = new Set(starts.filter(mine));
    const queue = [...seen];
    const from = new Map();
    while (queue.length) {
      const i = queue.shift();
      if (goal(i)) { const path = [i]; let k = i; while (from.has(k)) { k = from.get(k); path.push(k); } return path; }
      for (const j of neighbors(i)) if (!seen.has(j) && mine(j)) { seen.add(j); from.set(j, i); queue.push(j); }
    }
  }
  return null;
}
/** Restituisce la figura vincente del giocatore (o null), considerando le carte Vittoria giocate in questo turno. */
export function winningShape(board, p, mods = []) {
  const line = fourInRow(board, p);
  if (line) return { shape: line, reason: 'quattro in fila' };
  if (mods.includes('WIN_MONT')) { const t = trisWith(board, p, 1); if (t) return { shape: t, reason: 'tris con Montagna' }; }
  if (mods.includes('WIN_HILL')) { const t = trisWith(board, p, 2); if (t) return { shape: t, reason: 'tris con Collina' }; }
  if (mods.includes('WIN_EDGE')) { const c = edgeChain(board, p); if (c) return { shape: c, reason: 'catena tra due bordi' }; }
  if (reserveLeft(board, p) === 0) return { shape: [], reason: 'dischi finiti' };
  return null;
}

// ---------- Mazzi
function shuffle(cards, random = Math.random) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function draw(state, player, amount) {
  let drawn = 0;
  for (let i = 0; i < amount; i += 1) {
    if (player.deck.length === 0 && player.discard.length) {
      player.deck = shuffle(player.discard);
      player.discard = [];
    }
    if (player.deck.length === 0) break;
    player.hand.push(player.deck.pop());
    drawn += 1;
  }
  return drawn;
}
const newCard = (state, key) => ({ id: state.nextId++, key });
const log = (state, text) => { state.log.unshift(text); };
const me = (state) => state.players[state.current];
const rival = (state) => state.players[1 - state.current];
export const hasCode = (key, prefix) => CARDS[key].effects.some((code) => code.startsWith(prefix));
/** Guerra imminente e carte Vittoria, quando si comprano, vanno negli scarti invece che in cima al mazzo. */
export const goesToDiscard = (key) => hasCode(key, 'GUERRA_IMM') || hasCode(key, 'WIN_');
export const isWarCard = (key) => hasCode(key, 'GUERRA');
export function ownedWinCodes(player) {
  const all = [...player.deck, ...player.hand, ...player.discard, ...player.played];
  return WIN_CODES.filter((code) => all.some((item) => CARDS[item.key].effects.includes(code)));
}

const freshTurn = () => ({
  placeLimit: 1, placeRule: null, placements: [], noPlace: false,
  conv: { 1: 0, 2: 0, 3: 0, 4: 0 }, winMods: [], skipWin: false,
});

export function newGame(random = Math.random, mode = 'hotseat') {
  const state = {
    version: 10, mode, nextId: 1,
    board: GRID.flat().map(() => emptyCell()),
    market: [], marketDeck: [], marketDiscard: [],
    junkPile: JUNK_KEY ? JUNK_CARDS[JUNK_KEY].supply : 0, resumePhase: 'actions', boughtThisTurn: false,
    players: [0, 1].map((index) => ({
      name: index === 1 && mode === 'automa' ? 'Automa' : PLAYER_NAMES[index],
      deck: [], hand: [], discard: [], played: [], trashed: [], aside: [], oro: 0, handSize: HAND_SIZE, income: 0, deckSide: 0,
    })),
    current: random() < 0.5 ? 0 : 1, first: null, turn: 1,
    phase: 'actions', t: freshTurn(), build: null, pending: [], effect: null, coins: 0,
    winner: null, winningLine: null, endReason: null, log: [],
  };
  state.first = state.current;
  state.marketDeck = shuffle(MARKET_KEYS.flatMap((key) => Array(CARDS[key].supply).fill(key)), random);
  state.market = state.marketDeck.splice(0, MARKET_SIZE);
  state.players.forEach((player, index) => {
    const side = index === state.first ? 0 : 1;
    player.deckSide = side;
    const keys = STARTER_DECKS[side].flatMap((key) => Array(CARDS[key].supply).fill(key));
    player.deck = shuffle(keys.map((key) => newCard(state, key)), random);
    for (let i = 0; i < FIRST_HAND[side]; i += 1) player.hand.push(player.deck.pop());
    player.oro = START_ORO[side];
  });
  log(state, `Inizia ${state.players[state.current].name} (mazzo 1, ${FIRST_HAND[0]} carte, ${START_ORO[0]} oro). ${state.players[1 - state.current].name} ha il mazzo 2 e ${START_ORO[1]} oro.`);
  return state;
}

// ---------- Carte Speciali
const NO_PLACE = ['SCAMBIA', 'RIBALTA'];
export function playSpecial(state, id) {
  if (state.phase !== 'actions') throw new Error('Ora non puoi giocare carte Speciale.');
  const player = me(state);
  const card = player.hand.find((item) => item.id === id);
  if (!card) throw new Error('La carta non è nella tua mano.');
  const data = CARDS[card.key];
  if (data.type !== 'Speciale') throw new Error('Questa carta non è una Speciale: usala per piazzare o come monete.');
  if (data.effects.some((code) => NO_PLACE.includes(code)) && state.t.placements.length) {
    throw new Error('Hai già piazzato in questo turno: questa carta vieta di piazzare, giocala prima del piazzamento.');
  }
  player.hand = player.hand.filter((item) => item !== card);
  player.played.push(card);
  log(state, `${player.name} gioca ${data.name}.`);
  state.pending.push(...data.effects.map((code) => ({ code, source: data.name, cardId: card.id })));
  resolvePending(state);
  return state;
}

// ---------- Piazzamento
/** Icone utili delle carte scelte per il territorio: icone del terreno, Jolly e conversioni Jolly delle Speciali. */
export function deployBudget(state, ids, index) {
  const player = me(state);
  const terrain = terrainAt(index);
  const cards = ids.map((id) => player.hand.find((item) => item.id === id));
  if (cards.some((item) => !item)) throw new Error('Una carta selezionata non è nella mano.');
  if (cards.some((item) => CARDS[item.key].type !== 'Icone')) throw new Error('Per piazzare usa solo carte con icone.');
  const conv = state.t.conv;
  const usable = (key) => {
    const icons = CARDS[key].icons;
    if (icons.J) return true;
    if (terrain && icons[terrain]) return true;
    return [1, 2, 3, 4].some((t) => t !== terrain && conv[t] > 0 && icons[t]);
  };
  if (cards.some((item) => !usable(item.key))) {
    throw new Error(terrain ? `Ogni carta deve avere l’icona ${TERRAINS[terrain].name} o Jolly.` : 'Nel lago servono icone Jolly.');
  }
  let icons = 0;
  const convUsed = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const item of cards) {
    const ic = CARDS[item.key].icons;
    icons += (ic.J || 0) + (terrain ? ic[terrain] || 0 : 0);
  }
  for (const t of [1, 2, 3, 4]) {
    if (t === terrain || !conv[t]) continue;
    const available = cards.reduce((sum, item) => sum + (CARDS[item.key].icons[t] || 0), 0);
    convUsed[t] = Math.min(conv[t], available);
    icons += convUsed[t];
  }
  return { cards, icons, convUsed, war: cards.some((item) => isWarCard(item.key)) };
}

/** Il territorio rispetta il vincolo del secondo piazzamento? */
export function secondPlacementOk(state, index) {
  const t = state.t;
  if (!t.placements.length) return true;
  const first = t.placements[0].cell;
  if (index === first) return false;
  const a = terrainAt(first), b = terrainAt(index);
  switch (t.placeRule) {
    case 'PLACE_MONT': return a === 1 && b === 1;
    case 'PLACE_HILL': return a === 2 && b === 2;
    case 'PLACE_EDGE': return a === b && oppositeEdges(first, index);
    case 'PLACE_DIFF': return a !== b;
    default: return false;
  }
}
export function canDeploy(state) {
  return state.phase === 'actions' && !state.t.noPlace && state.t.placements.length < state.t.placeLimit;
}
export function deploy(state, ids, index) {
  if (state.phase !== 'actions') throw new Error('Ora non puoi piazzare.');
  if (state.t.noPlace) throw new Error('In questo turno non puoi piazzare dischi.');
  if (state.t.placements.length >= state.t.placeLimit) throw new Error('Hai già piazzato in questo turno.');
  if (!Number.isInteger(index) || index < 0 || index > 24) throw new Error('Scegli un territorio.');
  if (!secondPlacementOk(state, index)) throw new Error('Il secondo territorio non rispetta la carta di doppio piazzamento.');
  if (!ids.length) throw new Error('Seleziona le carte con le icone del territorio.');
  const budget = deployBudget(state, ids, index);
  const player = me(state);
  player.hand = player.hand.filter((item) => !ids.includes(item.id));
  player.played.push(...budget.cards);
  for (const t of [1, 2, 3, 4]) state.t.conv[t] -= budget.convUsed[t];
  state.build = { cell: index, icons: budget.icons, war: budget.war, removed: false, placed: 0 };
  state.phase = 'build';
  log(state, `${player.name} sceglie ${coordOf(index)} (${TERRAINS[terrainAt(index)].name}) con ${budget.icons} ${budget.icons === 1 ? 'icona' : 'icone'}${budget.war ? ' e Guerra' : ''}.`);
  return state;
}

export function buildOptions(state) {
  const b = state.build;
  if (state.phase !== 'build' || !b) return [];
  const p = state.current;
  const cell = state.board[b.cell];
  const height = cell.stack.length;
  const removeCost = height;
  const cost = placeCost(state.board, b.cell);
  return [
    ...(b.war ? [{ kind: 'remove', label: 'Guerra: rimuovi il disco in cima', cost: `${removeCost} ${removeCost === 1 ? 'icona' : 'icone'}`,
      enabled: !b.removed && b.placed === 0 && height > 0 && topOf(cell) !== p && b.icons >= removeCost }] : []),
    { kind: 'place', label: isLake(b.cell) ? 'Piazza un disco nel lago' : `Piazza il ${height + 1}° disco`, cost: isLake(b.cell) ? '3 Jolly' : `${cost} icone`,
      enabled: b.icons >= cost && reserveLeft(state.board, p) > 0 && canStack(state.board, b.cell) },
  ];
}
export function buildAction(state, kind) {
  const option = buildOptions(state).find((o) => o.kind === kind);
  if (!option || !option.enabled) throw new Error('Questa azione non è possibile ora.');
  const b = state.build;
  const cell = state.board[b.cell];
  const name = me(state).name;
  if (kind === 'remove') {
    b.icons -= cell.stack.length;
    const owner = cell.stack.pop();
    b.removed = true;
    log(state, `${name} rimuove il disco di ${state.players[owner].name} in ${coordOf(b.cell)}.`);
  } else {
    b.icons -= placeCost(state.board, b.cell);
    cell.stack.push(state.current);
    b.placed += 1;
    log(state, `${name} piazza il ${cell.stack.length}° disco in ${coordOf(b.cell)}.`);
  }
  return state;
}
export function finishBuild(state) {
  if (state.phase !== 'build') throw new Error('Non stai piazzando.');
  const b = state.build;
  if (b.icons > 0) log(state, `${b.icons} ${b.icons === 1 ? 'icona non spesa si perde' : 'icone non spese si perdono'}.`);
  state.t.placements.push({ cell: b.cell, placed: b.placed, removed: b.removed });
  state.build = null;
  state.phase = 'actions';
  return state;
}

// ---------- Effetti
export function parseEffect(code) {
  const m = /^([A-Z_]+?)(\d)?$/.exec(code);
  return { kind: m ? m[1] : code, n: m && m[2] ? Number(m[2]) : 1 };
}
const countControlled = (state, test) => state.board.filter((cell, i) => topOf(cell) === state.current && test(i)).length;

export function effectTargets(state) {
  const e = state.effect;
  if (!e) return [];
  const p = state.current, board = state.board, player = me(state);
  const cells = board.map((cell, i) => ({ cell, i }));
  switch (e.kind) {
    case 'ELIMINA': return [...player.hand, ...player.discard].map((item) => item.id);
    case 'SCRUTA': return e.cards.map((item) => item.id);
    case 'SCAMBIA': case 'RIBALTA': return cells.filter(({ cell }) => cell.stack.length >= 2).map(({ i }) => i);
    case 'ABBATTI': return cells.filter(({ cell }) => cell.stack.length > 0).map(({ i }) => i);
    case 'SPOSTA': {
      const free = (j) => !isLake(j) && board[j].stack.length === 0;
      if (e.from === undefined) return cells.filter(({ cell, i }) => topOf(cell) === p && neighbors(i).some(free)).map(({ i }) => i);
      return neighbors(e.from).filter(free);
    }
    default: return [];
  }
}

function startEffect(state, item) {
  const player = me(state);
  const { kind, n } = parseEffect(item.code);
  const name = EFFECTS[item.code]?.name || item.code;
  const t = state.t;
  const drawN = (amount) => {
    const drawn = draw(state, player, amount);
    log(state, `${player.name} pesca ${drawn} ${drawn === 1 ? 'carta' : 'carte'} (${item.source}).`);
  };
  const gainOro = (amount) => { player.oro += amount; log(state, `${player.name} prende ${amount} oro (${item.source}).`); };
  switch (kind) {
    case 'DRAW_HILL': drawN(countControlled(state, (i) => terrainAt(i) === 2)); return false;
    case 'DRAW_MOUNT': drawN(countControlled(state, (i) => terrainAt(i) === 1)); return false;
    case 'DRAW_EDGE': drawN(countControlled(state, isEdge)); return false;
    case 'ORO_HILL': gainOro(countControlled(state, (i) => terrainAt(i) === 2)); return false;
    case 'ORO_FOREST': gainOro(countControlled(state, (i) => terrainAt(i) === 3)); return false;
    case 'PESCA': drawN(n); return false;
    case 'ORO': gainOro(n); return false;
    case 'JOLLY': t.conv[n] += 1; log(state, `In questo turno 1 icona ${TERRAINS[n].name} vale come Jolly.`); return false;
    case 'WIN_MONT': case 'WIN_HILL': case 'WIN_EDGE':
      if (!t.winMods.includes(item.code)) t.winMods.push(item.code);
      log(state, `${player.name} può vincere a fine turno anche con: ${WIN_TEXT[item.code].toLowerCase()}.`);
      return false;
    case 'PLACE_MONT': case 'PLACE_HILL': case 'PLACE_EDGE': case 'PLACE_DIFF':
      t.placeLimit = 2; t.placeRule = item.code;
      if (item.code === 'PLACE_DIFF') t.skipWin = true;
      log(state, `${player.name} può piazzare in due territori (${name}).`);
      return false;
    case 'MANO': case 'RENDITA': {
      const card = player.played.find((c) => c.id === item.cardId);
      if (card) { player.played = player.played.filter((c) => c !== card); player.aside.push(card); }
      if (kind === 'MANO') { player.handSize = 6; log(state, `${player.name} da ora pesca 6 carte.`); }
      else { player.income += 1; log(state, `${player.name} da ora riceve 1 oro all’inizio di ogni turno.`); }
      return false;
    }
    case 'SABOTA': case 'SABOTA_TOP': {
      const other = rival(state);
      let given = 0;
      for (let i = 0; i < n && state.junkPile > 0 && JUNK_KEY; i += 1) {
        const junk = newCard(state, JUNK_KEY);
        if (kind === 'SABOTA') other.discard.push(junk); else other.deck.push(junk);
        state.junkPile -= 1; given += 1;
      }
      log(state, given ? `${player.name} mette ${given} ${given === 1 ? 'Sabotatore' : 'Sabotatori'} ${kind === 'SABOTA' ? 'negli scarti' : 'in cima al mazzo'} di ${other.name}.` : 'Non ci sono più Sabotatori.');
      return false;
    }
    default: break;
  }
  const effect = { ...item, kind, n, name, done: 0 };
  if (kind === 'SCRUTA') {
    if (player.deck.length < 3 && player.discard.length) {
      player.deck = [...shuffle(player.discard), ...player.deck];
      player.discard = [];
    }
    effect.cards = player.deck.splice(-3);
  }
  state.effect = effect;
  if (!effectTargets(state).length) {
    if (effect.cards) player.deck.push(...effect.cards);
    state.effect = null;
    log(state, `${name}: nessun bersaglio valido.`);
    return false;
  }
  state.phase = 'effect';
  return true;
}

function resolvePending(state) {
  while (state.pending.length) {
    const item = state.pending.shift();
    if (startEffect(state, item)) return;
  }
  state.phase = state.resumePhase || 'actions';
}
function closeEffect(state) {
  state.effect = null;
  state.phase = state.resumePhase || 'actions';
  resolvePending(state);
}

export function chooseTarget(state, target) {
  if (state.phase !== 'effect') throw new Error('Non c’è un effetto da risolvere.');
  const e = state.effect;
  if (!effectTargets(state).includes(target)) throw new Error('Bersaglio non valido.');
  const board = state.board, player = me(state);
  switch (e.kind) {
    case 'ELIMINA': {
      const card = player.hand.find((item) => item.id === target) || player.discard.find((item) => item.id === target);
      player.hand = player.hand.filter((item) => item.id !== target);
      player.discard = player.discard.filter((item) => item.id !== target);
      if (CARDS[card.key].type === 'Sabotatore') state.junkPile += 1; else player.trashed.push(card);
      log(state, `${player.name} elimina ${CARDS[card.key].name} dal mazzo.`);
      break;
    }
    case 'SCRUTA': {
      const card = e.cards.find((item) => item.id === target);
      player.hand.push(card);
      player.deck.push(...e.cards.filter((item) => item !== card));
      log(state, `${player.name} prende ${CARDS[card.key].name} tra le prime 3 carte.`);
      break;
    }
    case 'SCAMBIA': {
      const s = board[target].stack;
      [s[s.length - 1], s[s.length - 2]] = [s[s.length - 2], s[s.length - 1]];
      state.t.noPlace = true;
      log(state, `${player.name} scambia i due dischi in cima in ${coordOf(target)}.`);
      break;
    }
    case 'RIBALTA':
      board[target].stack.reverse();
      state.t.noPlace = true;
      log(state, `${player.name} ribalta la pila in ${coordOf(target)}.`);
      break;
    case 'ABBATTI': {
      const owner = board[target].stack.pop();
      log(state, `${player.name} rimuove il disco di ${state.players[owner].name} in cima a ${coordOf(target)}.`);
      break;
    }
    case 'SPOSTA':
      if (e.from === undefined) { e.from = target; return state; }
      board[target].stack.push(board[e.from].stack.pop());
      log(state, `${player.name} sposta un suo disco da ${coordOf(e.from)} a ${coordOf(target)}.`);
      break;
    default: break;
  }
  e.done += 1;
  if (e.kind === 'ELIMINA' && e.done < e.n && effectTargets(state).length) return state;
  closeEffect(state);
  return state;
}
export function skipEffect(state) {
  if (state.phase !== 'effect') throw new Error('Non c’è un effetto da saltare.');
  const e = state.effect;
  if (e.kind === 'SCRUTA') me(state).deck.push(...e.cards);
  closeEffect(state);
  return state;
}

// ---------- Acquisti
function spendHand(state) {
  const player = me(state);
  const cards = player.hand;
  if (!cards.length) return;
  player.hand = [];
  player.played.push(...cards);
  state.coins += cards.reduce((sum, item) => sum + CARDS[item.key].coins, 0);
  for (const item of cards) {
    for (const code of CARDS[item.key].bottom || []) state.pending.push({ code, source: CARDS[item.key].name, cardId: item.id });
  }
  resolvePending(state);
}
export function toPurchase(state) {
  if (state.phase !== 'actions') throw new Error('Concludi prima il piazzamento o l’effetto in corso.');
  state.phase = 'purchase';
  state.resumePhase = 'purchase';
  spendHand(state);
  return state;
}
const budgetOf = (state) => state.coins + me(state).oro;
function pay(state, cost) {
  const player = me(state);
  if (budgetOf(state) < cost) throw new Error(`Servono ${cost}; hai ${state.coins} monete e ${player.oro} oro.`);
  const fromOro = Math.max(0, cost - state.coins);
  state.coins = Math.max(0, state.coins - cost);
  player.oro -= fromOro;
}
function refillMarket(state) {
  while (state.market.length < MARKET_SIZE) {
    if (!state.marketDeck.length) {
      if (!state.marketDiscard.length) return;
      state.marketDeck = shuffle(state.marketDiscard);
      state.marketDiscard = [];
      log(state, 'Il mazzo del mercato si rimescola con gli scarti del mercato.');
    }
    state.market.push(state.marketDeck.shift());
  }
}
export function canBuy(state, key) {
  return state.phase === 'purchase' && state.market.includes(key) && budgetOf(state) >= CARDS[key].cost;
}
export function buy(state, key) {
  if (state.phase !== 'purchase') throw new Error('Ora non puoi acquistare.');
  if (!state.market.includes(key)) throw new Error('Carta non disponibile nel mercato.');
  const player = me(state);
  pay(state, CARDS[key].cost);
  const card = newCard(state, key);
  const toDiscard = goesToDiscard(key);
  if (toDiscard) player.discard.push(card); else player.deck.push(card);
  state.market.splice(state.market.indexOf(key), 1);
  refillMarket(state);
  state.boughtThisTurn = true;
  log(state, `${player.name} acquista ${CARDS[key].name} per ${CARDS[key].cost}: va ${toDiscard ? 'negli scarti' : 'in cima al mazzo'}.`);
  return state;
}
export function refreshMarket(state) {
  if (state.phase !== 'purchase') throw new Error('Puoi rinnovare il mercato solo durante gli acquisti.');
  pay(state, REFRESH_COST);
  state.marketDiscard.push(...state.market);
  state.market = [];
  refillMarket(state);
  log(state, `${me(state).name} paga ${REFRESH_COST} e rinnova il mercato.`);
  return state;
}
export function finishPurchase(state) {
  if (state.phase !== 'purchase') throw new Error('Non sei nella fase di acquisto.');
  if (!state.boughtThisTurn) {
    me(state).oro += 1;
    log(state, `${me(state).name} non compra nulla e prende 1 oro.`);
  }
  state.phase = 'end';
  return state;
}

// ---------- Fine turno
function checkWinner(state) {
  const p = state.current;
  const order = state.t.skipWin ? [1 - p] : [p, 1 - p];
  for (const who of order) {
    const win = winningShape(state.board, who, who === p ? state.t.winMods : []);
    if (win) {
      state.winner = who;
      state.winningLine = win.shape;
      state.endReason = win.reason;
      state.phase = 'finished';
      log(state, `${state.players[who].name} vince: ${win.reason}!`);
      return true;
    }
  }
  return false;
}
function startTurn(state) {
  const player = me(state);
  state.coins = 0;
  state.t = freshTurn();
  state.boughtThisTurn = false;
  state.resumePhase = 'actions';
  state.phase = 'actions';
  if (player.income) { player.oro += player.income; log(state, `${player.name} riceve ${player.income} oro di rendita.`); }
}
export function endTurn(state) {
  if (state.phase !== 'end') throw new Error('Concludi prima le azioni del turno.');
  const player = me(state);
  if (state.t.skipWin) log(state, 'Doppio piazzamento in terreni diversi: niente vittoria per te a fine turno.');
  if (checkWinner(state)) return state;
  player.discard.push(...player.hand, ...player.played);
  player.hand = [];
  player.played = [];
  state.coins = 0;
  draw(state, player, player.handSize);
  state.current = 1 - state.current;
  if (state.current === state.first) state.turn += 1;
  log(state, `Turno di ${me(state).name}.`);
  startTurn(state);
  return state;
}
/** Vittoria che scatterebbe a fine turno, per avvisare il giocatore. */
export function pendingWin(state) {
  if (state.winner !== null || state.t.skipWin) return null;
  return winningShape(state.board, state.current, state.t.winMods);
}
