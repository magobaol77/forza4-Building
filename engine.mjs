import { MARKET_CARDS, STARTER_CARDS, STARTER_DECKS, JUNK_CARDS, SPECIAL_CARDS, EFFECTS } from './cards-data.mjs';

// Giro di regole 1.3 · mazzo v1.10: plancia modulare, permanenti sempre in gioco, vittorie da un turno.
// Tessere della plancia: mescolate a ogni partita (4 Montagne, 5 Colline, 6 Foreste, 7 Campi, 3 Laghi).
export const TILES = [...Array(4).fill(1), ...Array(5).fill(2), ...Array(6).fill(3), ...Array(7).fill(4), ...Array(3).fill(0)];
// Plancia ridotta 4×4: 2 Montagne, 3 Colline, 4 Foreste, 5 Campi, 2 Laghi.
export const TILES16 = [...Array(2).fill(1), ...Array(3).fill(2), ...Array(4).fill(3), ...Array(5).fill(4), ...Array(2).fill(0)];
export const BOARD_SIZES = { 5: TILES, 4: TILES16 };

export const TERRAINS = {
  0: { name: 'Lago', icon: '≈', className: 'lake' },
  1: { name: 'Montagna', icon: '▲', className: 'mountain' },
  2: { name: 'Collina', icon: '◒', className: 'hill' },
  3: { name: 'Foresta', icon: '♠', className: 'forest' },
  4: { name: 'Campo', icon: '✦', className: 'field' },
  J: { name: 'Jolly', icon: '★', className: 'jolly' },
  L: { name: 'Lago', icon: '≈', className: 'lake' },
};

export const CARDS = { ...STARTER_CARDS, ...MARKET_CARDS, ...JUNK_CARDS, ...SPECIAL_CARDS };
/** Mazzo speciale: permanenti e condizioni di vittoria. Tre carte scoperte a inizio partita, pool comune. */
export const SPECIAL_KEYS = Object.keys(SPECIAL_CARDS);
export const SPECIAL_SIZE = 3;
export const JUNK_KEY = Object.keys(JUNK_CARDS)[0] || null;
export { EFFECTS, STARTER_DECKS };
export const MARKET_KEYS = Object.keys(MARKET_CARDS);
export const DISCS = 15;
export const HAND_SIZE = 5;
export const MARKET_SIZE = 5;
export const REFRESH_COST = 1;
export const PLAYER_NAMES = ['Ocra', 'Indaco'];
// Oro iniziale [primo giocatore, secondo giocatore] e carte della prima mano.
export const START_ORO = [1, 2];
/** Borghi della preparazione, da 0 a 4: uno per terreno, a partire dal terreno con più tessere (Campo, Foresta, Collina, Montagna). */
export const START_BORGHI = [4, 3, 2, 1];
export const DEFAULT_BORGHI = 2;
export const FIRST_HAND = [4, 5];

// Condizioni di vittoria dei permanenti Vittoria (player aid).
export const WIN_CODES = ['WIN_TRIS7', 'WIN_TRIS', 'WIN_CONN4', 'WIN_CORNERS', 'WIN_SAME3', 'WIN_LAKES', 'WIN_FOUR', 'WIN_TOWERS', 'WIN_NOW'];
export const REGGIA_ORO = 7;
export const WIN_TEXT = {
  WIN_TRIS7: 'Tris con 7 oro',
  WIN_TRIS: 'Tris',
  WIN_CONN4: '4 territori collegati',
  WIN_CORNERS: '3 angoli',
  WIN_SAME3: '3 territori dello stesso terreno',
  WIN_LAKES: 'Tutti i laghi',
  WIN_FOUR: '1 territorio per terreno',
  WIN_TOWERS: '3 pile da 3 dischi',
  WIN_NOW: 'Vittoria secca',
};
export const WIN_LONG = {
  WIN_TRIS7: '3 territori tuoi in fila, se a fine turno hai almeno 7 oro.',
  WIN_TRIS: '3 territori tuoi in fila, in orizzontale, verticale o diagonale.',
  WIN_CONN4: '4 territori tuoi collegati in orizzontale o verticale, in qualsiasi forma.',
  WIN_CORNERS: '3 dei 4 angoli della plancia.',
  WIN_SAME3: '3 territori tuoi dello stesso terreno.',
  WIN_LAKES: 'Tutti i laghi della plancia sono tuoi.',
  WIN_FOUR: 'Almeno 1 Montagna, 1 Collina, 1 Foresta e 1 Campo tuoi.',
  WIN_TOWERS: '3 territori tuoi con una pila di almeno 3 dischi.',
  WIN_NOW: 'Chi compra la Corona vince a fine turno, senza altri requisiti.',
};

// ---------- Plancia: la disposizione è nello stato della partita; il motore usa quella attiva.
let GRID_FLAT = [...TILES];
/** Lato della plancia attiva (5 o 4). */
export let N = 5;
/** Rende attiva la plancia di una partita (va chiamata quando si carica uno stato). */
export function useBoard(state) {
  if (state?.grid) {
    GRID_FLAT = state.grid;
    const size = Math.round(Math.sqrt(state.grid.length));
    if (size !== N) setSize(size);
  }
  return state;
}
export const terrainAt = (index) => GRID_FLAT[index];
export const isLake = (index) => GRID_FLAT[index] === 0;
export const coordOf = (index) => `${'ABCDE'[index % N]}${Math.floor(index / N) + 1}`;
const rowOf = (i) => Math.floor(i / N);
const colOf = (i) => i % N;
export let CORNERS = [0, 4, 20, 24];
const last = () => N - 1;
export const isEdge = (i) => rowOf(i) === 0 || rowOf(i) === last() || colOf(i) === 0 || colOf(i) === last();
export const oppositeEdges = (a, b) => (rowOf(a) === 0 && rowOf(b) === last()) || (rowOf(a) === last() && rowOf(b) === 0)
  || (colOf(a) === 0 && colOf(b) === last()) || (colOf(a) === last() && colOf(b) === 0);
export function neighbors(index) {
  const r = rowOf(index), c = colOf(index);
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([rr, cc]) => rr >= 0 && rr < N && cc >= 0 && cc < N)
    .map(([rr, cc]) => rr * N + cc);
}
// File di 4 e tris su tutta la plancia: un lago vuoto le interrompe, un lago con un disco (Pescatore) conta.
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function segments(length) {
  const out = [];
  for (const [dr, dc] of DIRECTIONS) {
    for (let r = 0; r < N; r += 1) {
      for (let c = 0; c < N; c += 1) {
        const cells = Array.from({ length }, (_, i) => [r + i * dr, c + i * dc]);
        if (cells.every(([rr, cc]) => rr >= 0 && rr < N && cc >= 0 && cc < N)) out.push(cells.map(([rr, cc]) => rr * N + cc));
      }
    }
  }
  return out;
}
export let LINES = segments(4);
export let TRIS = segments(3);
function setSize(size) {
  N = size;
  CORNERS = [0, N - 1, N * (N - 1), N * N - 1];
  LINES = segments(4);
  TRIS = segments(3);
}

// ---------- Pile e controllo
export const emptyCell = () => ({ stack: [] });
/** Disco neutro (Borgo): sta nella pila ma non appartiene a nessuno. */
export const NEUTRAL = 2;
export const topOf = (cell) => (cell && cell.stack.length ? cell.stack[cell.stack.length - 1] : null);
export const controller = topOf;
export const discsOnBoard = (board, p) => board.reduce((sum, cell) => sum + cell.stack.filter((o) => o === p).length, 0);
export const reserveLeft = (board, p) => DISCS - discsOnBoard(board, p);
export const controlledCount = (board, p) => board.filter((cell) => topOf(cell) === p).length;
/** Costo in icone del prossimo disco: tanti quanti i dischi nella pila dopo averlo messo. */
/** Sul lago: 1 icona Lago se è vuoto, 2 per coprire il disco dell'avversario. */
export const placeCost = (board, index) => (isLake(index) ? (board[index].stack.length ? 2 : 1) : board[index].stack.length + 1);
/** Il lago accetta un disco del giocatore p? Vuoto, oppure con in cima un disco dell'avversario. */
export const lakeOpenFor = (board, index, p) => !board[index].stack.length || topOf(board[index]) !== p;
export const adjacentToLake = (i) => !isLake(i) && neighbors(i).some(isLake);

// ---------- Vittoria
export function fourInRow(board, p) { return LINES.find((line) => line.every((i) => topOf(board[i]) === p)) || null; }
function connected(board, p, size) {
  const seen = new Set();
  for (let start = 0; start < board.length; start += 1) {
    if (seen.has(start) || topOf(board[start]) !== p) continue;
    const group = [start];
    seen.add(start);
    for (let k = 0; k < group.length; k += 1) {
      for (const j of neighbors(group[k])) if (!seen.has(j) && topOf(board[j]) === p) { seen.add(j); group.push(j); }
    }
    if (group.length >= size) return group;
  }
  return null;
}
/** Figura vincente del giocatore (o null), con le condizioni dei suoi permanenti Vittoria. */
export function winningShape(board, p, mods = []) {
  const line = fourInRow(board, p);
  if (line) return { shape: line, reason: 'quattro in fila' };
  if (mods.includes('WIN_NOW')) return { shape: [], reason: 'Corona' };
  if (mods.includes('WIN_TRIS')) { const t = TRIS.find((s) => s.every((i) => topOf(board[i]) === p)); if (t) return { shape: t, reason: 'tris' }; }
  if (mods.includes('WIN_CONN4')) { const g = connected(board, p, 4); if (g) return { shape: g, reason: '4 territori collegati (Mura)' }; }
  if (mods.includes('WIN_CORNERS')) { const c = CORNERS.filter((i) => topOf(board[i]) === p); if (c.length >= 3) return { shape: c, reason: '3 angoli (Torri di confine)' }; }
  if (mods.includes('WIN_SAME3')) {
    for (const t of [1, 2, 3, 4]) { const s = board.map((cell, i) => i).filter((i) => terrainAt(i) === t && topOf(board[i]) === p); if (s.length >= 3) return { shape: s, reason: '3 territori dello stesso terreno' }; }
  }
  if (mods.includes('WIN_LAKES')) {
    const lakes = board.map((cell, i) => i).filter(isLake);
    if (lakes.length && lakes.every((i) => topOf(board[i]) === p)) return { shape: lakes, reason: 'tutti i laghi (Signore dei laghi)' };
  }
  if (mods.includes('WIN_FOUR')) {
    const mine = [1, 2, 3, 4].map((t) => board.map((cell, i) => i).filter((i) => terrainAt(i) === t && topOf(board[i]) === p));
    if (mine.every((s) => s.length >= 1)) return { shape: mine.flat(), reason: '1 territorio per terreno (Quattro Terre)' };
  }
  if (mods.includes('WIN_TOWERS')) {
    const towers = board.map((cell, i) => i).filter((i) => topOf(board[i]) === p && board[i].stack.length >= 3);
    if (towers.length >= 3) return { shape: towers, reason: '3 pile da 3 dischi (Cittadelle)' };
  }
  if (reserveLeft(board, p) === 0) return { shape: [], reason: 'dischi finiti' };
  return null;
}

/** Condizioni di vittoria valide ora per il giocatore: la Reggia vale solo con almeno 7 oro. */
export function winModsFor(state, p) {
  if (p !== state.current) return [];
  const mods = [...state.t.winMods];
  if (mods.includes('WIN_TRIS7') && state.players[p].oro >= REGGIA_ORO) mods.push('WIN_TRIS');
  return mods;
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
      player.shuffles = (player.shuffles || 0) + 1; // statistiche: quante volte il mazzo si rimescola
      log(state, `${player.name} rimescola gli scarti: è il suo ${player.shuffles}° rimescolamento.`);
    }
    if (player.deck.length === 0) break;
    player.hand.push(player.deck.pop());
    drawn += 1;
  }
  if (drawn) state.secret += 1;
  return drawn;
}
const newCard = (state, key) => ({ id: state.nextId++, key });
const log = (state, text) => { state.log.unshift(text); };
const me = (state) => state.players[state.current];
const rival = (state) => state.players[1 - state.current];
export const swordsOf = (key) => CARDS[key].swords || 0;
/** Carta che si usa per piazzare. Le carte Speciale con un Jolly (Cercatore d'oro) lo danno quando si giocano. */
export const hasIcons = (key) => Object.keys(CARDS[key].icons).length > 0 && CARDS[key].type !== 'Speciale';
export const isPermanent = (key) => !!CARDS[key].permanent;
/** Carte che si giocano con «Gioca»: Speciali e Permanenti. */
export const isPlayable = (key) => CARDS[key].type === 'Speciale' || isPermanent(key);
/** Condizioni di vittoria dei permanenti che un giocatore ha a tavola. */
export const tableWinCodes = (player) => WIN_CODES.filter((code) => player.table.some((c) => CARDS[c.key].effects.includes(code)));
/** Carte Vittoria che un giocatore possiede (mazzo, mano, scarti, giocate): per il player aid. */
export const ownedWinCodes = (player) => {
  const all = [...player.deck, ...player.hand, ...player.discard, ...player.played, ...player.table];
  return WIN_CODES.filter((code) => all.some((c) => CARDS[c.key].effects.includes(code)));
};

const freshTurn = () => ({
  placeLimit: 1, placeRule: null, placements: [], noPlace: false,
  conv: { 1: 0, 2: 0, 3: 0, 4: 0 }, winMods: [], skipWin: false,
  permSwords: 0, attacked: false, lakeIcons: false, jolly: 0,
});

export function newGame(random = Math.random, mode = 'hotseat', grid = null, size = 5, { borghi = DEFAULT_BORGHI } = {}) {
  const state = {
    version: 19, mode, nextId: 1, secret: 0,
    grid: grid ? [...grid] : shuffle(BOARD_SIZES[size] || TILES, random),
    board: Array.from({ length: grid ? grid.length : (BOARD_SIZES[size] || TILES).length }, emptyCell),
    market: [], marketDeck: [], marketDiscard: [], special: [],
    junkPile: JUNK_KEY ? JUNK_CARDS[JUNK_KEY].supply : 0, resumePhase: 'actions', boughtThisTurn: false,
    players: [0, 1].map((index) => ({
      name: index === 1 && mode === 'automa' ? 'Automa' : PLAYER_NAMES[index],
      deck: [], hand: [], discard: [], played: [], trashed: [], table: [], oro: 0, handSize: HAND_SIZE, deckSide: 0,
    })),
    current: random() < 0.5 ? 0 : 1, first: null, turn: 1,
    phase: 'actions', t: freshTurn(), build: null, pending: [], effect: null, coins: 0,
    winner: null, winningLine: null, endReason: null, log: [], purchases: [],
  };
  useBoard(state);
  state.first = state.current;
  state.marketDeck = shuffle(MARKET_KEYS.flatMap((key) => Array(CARDS[key].supply).fill(key)), random);
  state.market = state.marketDeck.splice(0, MARKET_SIZE);
  state.special = shuffle(SPECIAL_KEYS, random).slice(0, SPECIAL_SIZE);
  state.players.forEach((player, index) => {
    const side = index === state.first ? 0 : 1;
    player.deckSide = side;
    const keys = STARTER_DECKS[side].flatMap((key) => Array(CARDS[key].supply).fill(key));
    player.deck = shuffle(keys.map((key) => newCard(state, key)), random);
    for (let i = 0; i < FIRST_HAND[side]; i += 1) player.hand.push(player.deck.pop());
    player.oro = START_ORO[side];
  });
  // Preparazione: da 0 a 4 Borghi, uno per terreno. 1 = Campo; 2 = Campo e Foresta; 3 = anche Collina; 4 = anche Montagna.
  const terrains = START_BORGHI.slice(0, Math.max(0, Math.min(START_BORGHI.length, borghi)));
  for (const terrain of terrains) {
    const options = state.board.map((c, i) => i).filter((i) => state.grid[i] === terrain && !state.board[i].stack.length);
    if (options.length) state.board[options[Math.floor(random() * options.length)]].stack.push(NEUTRAL);
  }
  state.borghi = terrains.length;
  log(state, `Inizia ${state.players[state.current].name} (${FIRST_HAND[0]} carte, ${START_ORO[0]} oro). ${state.players[1 - state.current].name} ha ${FIRST_HAND[1]} carte e ${START_ORO[1]} oro. ${terrains.length ? `Sulla plancia ${terrains.length === 1 ? 'un Borgo' : `${terrains.length} Borghi`}: ${terrains.map((t) => TERRAINS[t].name).join(', ')}.` : 'Nessun Borgo sulla plancia.'}`);
  return state;
}

// ---------- Speciali e Permanenti
const NO_PLACE = ['SCAMBIA', 'RIBALTA', 'LAGO'];
export function playSpecial(state, id) {
  useBoard(state);
  if (state.phase !== 'actions') throw new Error('Ora non puoi giocare carte Speciale.');
  const player = me(state);
  const card = player.hand.find((item) => item.id === id);
  if (!card) throw new Error('La carta non è nella tua mano.');
  const data = CARDS[card.key];
  if (!isPlayable(card.key)) throw new Error('Questa carta non si gioca da sola: usala per piazzare, per attaccare o come monete.');
  if (data.effects.some((code) => NO_PLACE.includes(code)) && state.t.placements.length) {
    throw new Error('Hai già piazzato in questo turno: questa carta vieta di piazzare, giocala prima del piazzamento.');
  }
  player.hand = player.hand.filter((item) => item !== card);
  if (data.permanent) {
    player.table.push(card);
    state.t.permSwords += data.swords || 0;
    log(state, `${player.name} mette a tavola ${data.name}.`);
  } else {
    player.played.push(card);
    log(state, `${player.name} gioca ${data.name}.`);
    if (data.icons.J) {
      state.t.jolly = (state.t.jolly || 0) + data.icons.J;
      log(state, `${player.name} ha ${state.t.jolly} Jolly da aggiungere a un piazzamento di questo turno.`);
    }
  }
  state.pending.push(...data.effects.map((code) => ({ code, source: data.name, cardId: card.id })));
  resolvePending(state);
  return state;
}

// ---------- Piazzamento
/** Icone utili delle carte scelte per il territorio: icone del terreno, Jolly e conversioni Jolly. */
export function deployBudget(state, ids, index) {
  useBoard(state);
  const player = me(state);
  const terrain = terrainAt(index);
  const cards = ids.map((id) => player.hand.find((item) => item.id === id));
  if (cards.some((item) => !item)) throw new Error('Una carta selezionata non è nella mano.');
  if (cards.some((item) => !hasIcons(item.key) || isPermanent(item.key))) throw new Error('Per piazzare usa solo carte con icone terreno.');
  if (!terrain) {
    // Lago: contano solo le icone Lago.
    if (cards.some((item) => !CARDS[item.key].icons.L)) throw new Error('Sul lago si piazza solo con le icone Lago.');
    return { cards, icons: cards.reduce((sum, item) => sum + CARDS[item.key].icons.L, 0), convUsed: { 1: 0, 2: 0, 3: 0, 4: 0 } };
  }
  const conv = state.t.conv;
  const usable = (key) => {
    const icons = CARDS[key].icons;
    return icons.J || icons[terrain] || [1, 2, 3, 4].some((t) => t !== terrain && conv[t] > 0 && icons[t]);
  };
  if (cards.some((item) => !usable(item.key))) throw new Error(`Ogni carta deve avere l’icona ${TERRAINS[terrain].name} o Jolly.`);
  let real = 0;
  const convUsed = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const item of cards) real += CARDS[item.key].icons[terrain] || 0;
  for (const t of [1, 2, 3, 4]) {
    if (t === terrain || !conv[t]) continue;
    const available = cards.reduce((sum, item) => sum + (CARDS[item.key].icons[t] || 0), 0);
    convUsed[t] = Math.min(conv[t], available);
    real += convUsed[t];
  }
  // Regola 1.4: il Jolly si aggiunge a un terreno, ma da solo non basta.
  if (!real) throw new Error(`Il Jolly da solo non basta: aggiungi una carta con l’icona ${TERRAINS[terrain].name}.`);
  const jollyUsed = state.t.jolly || 0;
  const icons = real + jollyUsed + cards.reduce((sum, item) => sum + (CARDS[item.key].icons.J || 0), 0);
  return { cards, icons, convUsed, jollyUsed };
}
/** Il territorio rispetta il vincolo del secondo piazzamento? */
export function secondPlacementOk(state, index) {
  const t = state.t;
  if (isLake(index) && !lakeOpenFor(state.board, index, state.current)) return false;
  if (!t.placements.length) return true;
  const first = t.placements[0].cell;
  if (index === first) return false;
  const a = terrainAt(first), b = terrainAt(index);
  switch (t.placeRule) {
    case 'PLACE_MONT': return a === 1 && b === 1;
    case 'PLACE_HILL': return a === 2 && b === 2;
    case 'PLACE_EDGE': return a === b && oppositeEdges(first, index);
    case 'PLACE_DIFF': return a !== b;
    case 'PLACE_ANY': return true; // Colono v1.16: due territori qualsiasi
    default: return false;
  }
}
export function canDeploy(state) {
  return state.phase === 'actions' && !state.t.noPlace && state.t.placements.length < state.t.placeLimit;
}
export function deploy(state, ids, index) {
  useBoard(state);
  if (state.phase !== 'actions') throw new Error('Ora non puoi piazzare.');
  if (state.t.noPlace) throw new Error('In questo turno non puoi piazzare dischi.');
  if (state.t.placements.length >= state.t.placeLimit) throw new Error('Hai già piazzato in questo turno.');
  if (!Number.isInteger(index) || index < 0 || index >= state.board.length) throw new Error('Scegli un territorio.');
  if (isLake(index) && !lakeOpenFor(state.board, index, state.current)) throw new Error('Questo lago è già tuo.');
  if (!secondPlacementOk(state, index)) throw new Error('Il secondo territorio non rispetta la carta di doppio piazzamento.');
  if (!ids.length) throw new Error('Seleziona le carte con le icone del territorio.');
  const budget = deployBudget(state, ids, index);
  const player = me(state);
  player.hand = player.hand.filter((item) => !ids.includes(item.id));
  player.played.push(...budget.cards);
  for (const t of [1, 2, 3, 4]) state.t.conv[t] -= budget.convUsed[t];
  if (budget.jollyUsed) state.t.jolly -= budget.jollyUsed;
  state.build = { cell: index, icons: budget.icons, placed: 0 };
  state.phase = 'build';
  log(state, `${player.name} sceglie ${coordOf(index)} (${TERRAINS[terrainAt(index)].name}) con ${budget.icons} ${budget.icons === 1 ? 'icona' : 'icone'}.`);
  return state;
}
export function buildOptions(state) {
  const b = state.build;
  if (state.phase !== 'build' || !b) return [];
  const height = state.board[b.cell].stack.length;
  const cost = placeCost(state.board, b.cell);
  if (isLake(b.cell)) return [{ kind: 'place', label: height ? 'Copri il disco sul lago' : 'Piazza un disco sul lago', cost: `${cost} ${cost === 1 ? 'icona' : 'icone'} Lago`,
    enabled: lakeOpenFor(state.board, b.cell, state.current) && b.icons >= cost && reserveLeft(state.board, state.current) > 0 }];
  return [{ kind: 'place', label: `Piazza il ${height + 1}° disco`, cost: `${cost} ${cost === 1 ? 'icona' : 'icone'}`,
    enabled: b.icons >= cost && reserveLeft(state.board, state.current) > 0 }];
}
export function buildAction(state, kind) {
  const option = buildOptions(state).find((o) => o.kind === kind);
  if (!option || !option.enabled) throw new Error('Questa azione non è possibile ora.');
  const b = state.build;
  const cell = state.board[b.cell];
  b.icons -= placeCost(state.board, b.cell);
  cell.stack.push(state.current);
  b.placed += 1;
  log(state, `${me(state).name} piazza il ${cell.stack.length}° disco in ${coordOf(b.cell)}.`);
  return state;
}
export function finishBuild(state) {
  if (state.phase !== 'build') throw new Error('Non stai piazzando.');
  const b = state.build;
  if (b.icons > 0) log(state, `${b.icons} ${b.icons === 1 ? 'icona non spesa si perde' : 'icone non spese si perdono'}.`);
  state.t.placements.push({ cell: b.cell, placed: b.placed });
  state.build = null;
  state.phase = 'actions';
  return state;
}

// ---------- Attacco con le spade: uno a turno
/** Spade disponibili con le carte scelte più quelle dei permanenti in questo turno. */
export function attackBudget(state, ids) {
  const player = me(state);
  const cards = ids.map((id) => player.hand.find((item) => item.id === id));
  if (cards.some((item) => !item)) throw new Error('Una carta selezionata non è nella mano.');
  if (cards.some((item) => !swordsOf(item.key) || isPermanent(item.key))) throw new Error('Per attaccare usa solo carte con spade.');
  return { cards, swords: cards.reduce((s, item) => s + swordsOf(item.key), 0) + state.t.permSwords };
}
/** Bersagli raggiungibili con un certo numero di spade: territori (indice) e permanenti avversari («p<id>»). */
export function attackTargets(state, swords) {
  const o = 1 - state.current;
  const cells = state.board.map((cell, i) => i).filter((i) => topOf(state.board[i]) === o && state.board[i].stack.length <= swords);
  const perms = state.players[o].table.filter((c) => CARDS[c.key].shields <= swords).map((c) => `p${c.id}`);
  return [...cells, ...perms];
}
export function canAttack(state) { return state.phase === 'actions' && !state.t.attacked; }
export function attack(state, ids, target) {
  useBoard(state);
  if (state.phase !== 'actions') throw new Error('Ora non puoi attaccare.');
  if (state.t.attacked) throw new Error('Hai già attaccato in questo turno.');
  const { cards, swords } = attackBudget(state, ids);
  if (!swords) throw new Error('Non hai spade.');
  if (!attackTargets(state, swords).includes(target)) throw new Error('Non hai abbastanza spade per questo bersaglio (servono spade pari all’altezza della pila, o agli scudi).');
  const player = me(state);
  const other = rival(state);
  player.hand = player.hand.filter((item) => !ids.includes(item.id));
  player.played.push(...cards);
  state.t.attacked = true;
  if (typeof target === 'string') {
    const id = Number(target.slice(1));
    const card = other.table.find((c) => c.id === id);
    other.table = other.table.filter((c) => c !== card);
    other.discard.push(card);
    log(state, `${player.name} attacca con ${swords} ${swords === 1 ? 'spada' : 'spade'} e abbatte ${CARDS[card.key].name}: torna negli scarti di ${other.name}.`);
  } else {
    state.board[target].stack.pop();
    log(state, `${player.name} attacca con ${swords} ${swords === 1 ? 'spada' : 'spade'} e toglie il disco di ${other.name} in ${coordOf(target)}.`);
  }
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
    // Scarta: una carta della mano (id) oppure una carta del mercato (-1, -2, … per posizione).
    case 'SCARTA': return [...player.hand.map((item) => item.id), ...state.market.map((key, i) => -(i + 1))];
    case 'LAGO': return reserveLeft(board, p) > 0 ? cells.filter(({ cell, i }) => isLake(i) && !cell.stack.length).map(({ i }) => i) : [];
    // Il Borgo (disco neutro) non si muove: niente scambi, ribaltamenti o abbattimenti che lo spostano.
    case 'SCAMBIA': return cells.filter(({ cell }) => cell.stack.length >= 2 && !cell.stack.slice(-2).includes(NEUTRAL)).map(({ i }) => i);
    case 'RIBALTA': return cells.filter(({ cell }) => cell.stack.length >= 2 && !cell.stack.includes(NEUTRAL)).map(({ i }) => i);
    case 'ABBATTI': return cells.filter(({ cell }) => cell.stack.length > 0 && topOf(cell) !== NEUTRAL).map(({ i }) => i);
    // Predone: solo un disco solitario (territorio con un solo disco, non un Borgo).
    case 'ABBATTI_SOLO': return cells.filter(({ cell }) => cell.stack.length === 1 && topOf(cell) !== NEUTRAL).map(({ i }) => i);
    // Borghi dalle carte: su un territorio vuoto, oppure sopra un disco dell'avversario. Mai sui laghi.
    case 'BORGO': return cells.filter(({ cell, i }) => !isLake(i) && !cell.stack.length).map(({ i }) => i);
    case 'BORGO_TOP': return cells.filter(({ cell, i }) => !isLake(i) && topOf(cell) === 1 - p).map(({ i }) => i);
    // Tribuno (mazzo v1.21): Borgo dove vuoi, su un territorio vuoto o sopra un disco qualsiasi; non sui laghi né sopra un altro Borgo.
    case 'BORGO_ANY': return cells.filter(({ cell, i }) => !isLake(i) && topOf(cell) !== NEUTRAL).map(({ i }) => i);
    case 'RINFORZA': return reserveLeft(board, p) > 0 ? cells.filter(({ cell, i }) => !isLake(i) && topOf(cell) === p).map(({ i }) => i) : [];
    case 'SPOSTA_OPP':
      if (e.from === undefined) return cells.filter(({ cell, i }) => topOf(cell) === 1 - p && neighbors(i).some((j) => !isLake(j))).map(({ i }) => i);
      return neighbors(e.from).filter((j) => !isLake(j));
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
    case 'DRAW_LAKE': drawN(countControlled(state, adjacentToLake)); return false;
    case 'LAGO_ICONS': t.lakeIcons = true; log(state, `In questo turno ${player.name} può piazzare 1 disco su un lago con 3 icone identiche.`); return false;
    case 'ORO_HILL': gainOro(countControlled(state, (i) => terrainAt(i) === 2)); return false;
    case 'ORO_FOREST': gainOro(countControlled(state, (i) => terrainAt(i) === 3)); return false;
    case 'ORO_FIELD': gainOro(countControlled(state, (i) => terrainAt(i) === 4)); return false;
    case 'PESCA': drawN(n); return false;
    case 'ORO': gainOro(n); return false;
    case 'JOLLY': t.conv[n] += 1; log(state, `In questo turno 1 icona ${TERRAINS[n].name} vale come Jolly.`); return false;
    // parseEffect toglie la cifra finale: WIN_CONN4 e WIN_SAME3 arrivano qui come WIN_CONN e WIN_SAME.
    case 'WIN_TRIS': case 'WIN_CONN': case 'WIN_CORNERS': case 'WIN_SAME': case 'WIN_LAKES': case 'WIN_FOUR': case 'WIN_TOWERS': case 'WIN_NOW':
      if (!t.winMods.includes(item.code)) t.winMods.push(item.code);
      log(state, `${player.name} può vincere a fine turno anche con: ${WIN_TEXT[item.code].toLowerCase()}.`);
      return false;
    case 'PLACE_MONT': case 'PLACE_HILL': case 'PLACE_EDGE': case 'PLACE_DIFF': case 'PLACE_ANY':
      t.placeLimit = 2; t.placeRule = item.code;
      if (item.code === 'PLACE_DIFF' || item.code === 'PLACE_ANY') t.skipWin = true;
      log(state, `${player.name} può piazzare in due territori (${item.source}).`);
      return false;
    case 'SABOTA': case 'SABOTA_TOP': case 'SABOTA_MOUNT': {
      const other = rival(state);
      const top = kind === 'SABOTA_TOP';
      // Brigante: 1 Sabotatore per ogni Montagna che controlli.
      const count = kind === 'SABOTA_MOUNT' ? countControlled(state, (i) => terrainAt(i) === 1) : n;
      let given = 0;
      for (let i = 0; i < count && state.junkPile > 0 && JUNK_KEY; i += 1) {
        const junk = newCard(state, JUNK_KEY);
        if (top) other.deck.push(junk); else other.discard.push(junk);
        state.junkPile -= 1; given += 1;
      }
      log(state, given ? `${player.name} mette ${given} ${given === 1 ? 'Sabotatore' : 'Sabotatori'} ${top ? 'in cima al mazzo' : 'negli scarti'} di ${other.name}.` : (count ? 'Non ci sono più Sabotatori.' : `${player.name} non controlla Montagne: nessun Sabotatore.`));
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
    state.secret += 1;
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
  useBoard(state);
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
    case 'SCARTA': {
      if (target < 0) {
        const key = state.market.splice(-target - 1, 1)[0];
        state.marketDiscard.push(key);
        refillMarket(state);
        state.secret += 1;
        log(state, `${player.name} scarta ${CARDS[key].name} dal mercato, che si riempie.`);
      } else {
        const card = player.hand.find((item) => item.id === target);
        player.hand = player.hand.filter((item) => item.id !== target);
        player.discard.push(card);
        draw(state, player, 1);
        state.secret += 1;
        log(state, `${player.name} scarta ${CARDS[card.key].name} dalla mano e pesca 1 carta.`);
      }
      break;
    }
    case 'SCRUTA': {
      const card = e.cards.find((item) => item.id === target);
      player.hand.push(card);
      player.deck.push(...e.cards.filter((item) => item !== card));
      log(state, `${player.name} prende ${CARDS[card.key].name} tra le prime 3 carte.`);
      break;
    }
    case 'LAGO':
      board[target].stack.push(state.current);
      state.t.noPlace = true;
      log(state, `${player.name} mette un disco sul lago ${coordOf(target)}.`);
      break;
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
    case 'ABBATTI': case 'ABBATTI_SOLO': {
      const owner = board[target].stack.pop();
      log(state, `${player.name} rimuove il disco di ${state.players[owner].name} in cima a ${coordOf(target)}.`);
      break;
    }
    case 'SPOSTA':
      if (e.from === undefined) { e.from = target; return state; }
      board[target].stack.push(board[e.from].stack.pop());
      log(state, `${player.name} sposta un suo disco da ${coordOf(e.from)} a ${coordOf(target)}.`);
      break;
    case 'SPOSTA_OPP':
      if (e.from === undefined) { e.from = target; return state; }
      board[target].stack.push(board[e.from].stack.pop());
      log(state, `${player.name} sposta il disco di ${rival(state).name} da ${coordOf(e.from)} a ${coordOf(target)}.`);
      break;
    case 'BORGO': case 'BORGO_TOP': case 'BORGO_ANY': {
      const under = topOf(board[target]);
      board[target].stack.push(NEUTRAL);
      log(state, `${player.name} mette un Borgo ${under === null ? 'su' : under === state.current ? 'sopra un suo disco in' : 'sopra il disco di ' + rival(state).name + ' in'} ${coordOf(target)}.`);
    }
      break;
    case 'RINFORZA': {
      const n = Math.min(e.n, reserveLeft(board, state.current));
      for (let i = 0; i < n; i += 1) board[target].stack.push(state.current);
      log(state, `${player.name} mette ${n} ${n === 1 ? 'disco' : 'dischi'} in cima a ${coordOf(target)}.`);
      break;
    }
    default: break;
  }
  e.done += 1;
  if (['ELIMINA', 'SCARTA'].includes(e.kind) && e.done < e.n && effectTargets(state).length) return state;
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
      state.secret += 1;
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
  player.discard.push(newCard(state, key));
  (state.purchases ||= []).push({ seat: state.current, first: state.current === state.first, key, turn: state.turn });
  state.market.splice(state.market.indexOf(key), 1);
  refillMarket(state);
  state.boughtThisTurn = true;
  log(state, `${player.name} acquista ${CARDS[key].name} per ${CARDS[key].cost}: va negli scarti.`);
  return state;
}
/** Carte del Mazzo speciale: pool comune, non si rimpiazzano. Chi compra tiene la carta davanti a sé per sempre. */
export function canBuySpecial(state, key) {
  return state.phase === 'purchase' && (state.special || []).includes(key) && budgetOf(state) >= CARDS[key].cost;
}
export function buySpecial(state, key) {
  if (state.phase !== 'purchase') throw new Error('Ora non puoi acquistare.');
  if (!(state.special || []).includes(key)) throw new Error('Carta non disponibile nel Mazzo speciale.');
  const player = me(state);
  const data = CARDS[key];
  pay(state, data.cost);
  player.table.push(newCard(state, key));
  state.special.splice(state.special.indexOf(key), 1);
  (state.purchases ||= []).push({ seat: state.current, first: state.current === state.first, key, turn: state.turn });
  state.boughtThisTurn = true;
  log(state, `${player.name} acquista ${data.name} per ${data.cost}: resta davanti a lui per tutta la partita.`);
  // Le condizioni di vittoria valgono subito; Pesca e Oro partono dal prossimo turno.
  for (const code of data.effects.filter((c) => c.startsWith('WIN_'))) {
    if (!state.t.winMods.includes(code)) state.t.winMods.push(code);
    log(state, `${player.name} può vincere a fine turno anche con: ${WIN_TEXT[code].toLowerCase()}.`);
  }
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
    const win = winningShape(state.board, who, winModsFor(state, who));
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
/** Inizio turno: i permanenti a tavola danno di nuovo il loro effetto e le loro spade. */
function startTurn(state) {
  const player = me(state);
  state.coins = 0;
  state.t = freshTurn();
  state.boughtThisTurn = false;
  state.resumePhase = 'actions';
  state.phase = 'actions';
  for (const card of player.table) {
    const data = CARDS[card.key];
    state.t.permSwords += data.swords || 0;
    state.pending.push(...data.effects.map((code) => ({ code, source: data.name, cardId: card.id })));
  }
  resolvePending(state);
}
export function endTurn(state) {
  useBoard(state);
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
  useBoard(state);
  if (state.winner !== null || state.t.skipWin) return null;
  return winningShape(state.board, state.current, winModsFor(state, state.current));
}
