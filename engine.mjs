import { MARKET_CARDS, STARTER_CARDS, JUNK_CARDS, EFFECTS } from './cards-data.mjs';

// Regolamento di prova v0.6 · mazzo v1.5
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
export { EFFECTS };
export const MARKET_KEYS = Object.keys(MARKET_CARDS);
export const STARTER_KEYS = Object.keys(STARTER_CARDS);
export const RESERVE = { col: 15, vil: 6, city: 3 };
export const PLAYER_NAMES = ['Ocra', 'Indaco'];
// Compensazione da testare: oro iniziale [primo giocatore, secondo giocatore].
export const START_ORO = [1, 2];

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
export const LINES = [];
for (const [dr, dc] of DIRECTIONS) {
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const cells = Array.from({ length: 4 }, (_, i) => [r + i * dr, c + i * dc]);
      if (cells.every(([rr, cc]) => rr >= 0 && rr < 5 && cc >= 0 && cc < 5 && GRID[rr][cc] !== 0)) {
        LINES.push(cells.map(([rr, cc]) => rr * 5 + cc));
      }
    }
  }
}

export function lineCounts() {
  const counts = Array(25).fill(0);
  for (const line of LINES) for (const i of line) counts[i] += 1;
  return counts;
}

export const terrainAt = (index) => GRID[Math.floor(index / 5)][index % 5];
export const coordOf = (index) => `${'ABCDE'[index % 5]}${Math.floor(index / 5) + 1}`;
export function neighbors(index) {
  const r = Math.floor(index / 5), c = index % 5;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([rr, cc]) => rr >= 0 && rr < 5 && cc >= 0 && cc < 5)
    .map(([rr, cc]) => rr * 5 + cc);
}
const playable = (index) => terrainAt(index) !== 0;

// ---------- Pezzi e controllo
export const emptyCell = () => ({ col: [0, 0], vil: [0, 0], city: null });
export function rankOf(cell, player) {
  if (!cell) return 0;
  if (cell.city === player) return 3;
  return cell.vil[player] ? 2 : cell.col[player] ? 1 : 0;
}
export function controller(cell) {
  if (!cell) return null;
  if (cell.city !== null) return cell.city;
  const a = rankOf(cell, 0), b = rankOf(cell, 1);
  return a === b ? null : a > b ? 0 : 1;
}
export const hasPiece = (cell, player) => !!cell && (cell.city === player || cell.vil[player] > 0 || cell.col[player] > 0);
export function used(board, player, kind) {
  let total = 0;
  for (const cell of board) {
    if (!cell) continue;
    if (kind === 'city') total += cell.city === player ? 1 : 0;
    else total += cell[kind][player];
  }
  return total;
}
export const reserveLeft = (board, player, kind) => RESERVE[kind] - used(board, player, kind);
export function controlledCount(board, player) { return board.filter((cell) => controller(cell) === player).length; }

/**
 * Azioni di costruzione su una casella, condivise da motore e automa.
 * kind: 'col' (1 icona), 'vil' (2 coloni → villaggio), 'city' (villaggio + 3 coloni → città),
 *       'cityPrize' (premio Crocevia: villaggio + 1 colono → città).
 */
export function canBuild(board, index, player, kind) {
  const cell = board[index];
  if (!cell || cell.city !== null) return false;
  if (kind === 'col') return reserveLeft(board, player, 'col') > 0;
  if (kind === 'vil') return !cell.vil[player] && cell.col[player] >= 2 && reserveLeft(board, player, 'vil') > 0;
  if (kind === 'city') return cell.vil[player] && cell.col[player] >= 3 && reserveLeft(board, player, 'city') > 0;
  if (kind === 'cityPrize') return cell.vil[player] && cell.col[player] >= 1 && reserveLeft(board, player, 'city') > 0;
  return false;
}
export function applyBuild(board, index, player, kind) {
  const cell = board[index];
  if (kind === 'col') cell.col[player] += 1;
  else if (kind === 'vil') { cell.col[player] -= 2; cell.vil[player] = 1; }
  else { board[index] = { col: [0, 0], vil: [0, 0], city: player }; }
}

// ---------- Obiettivi
const ctrlOf = (state) => state.board.map(controller);
const at = (r, c) => (r >= 0 && r < 5 && c >= 0 && c < 5 ? r * 5 + c : -1);
const developed = (cell, p) => !!cell && (cell.city === p || cell.vil[p] > 0);
export const OBJECTIVES = [
  { id: 1, name: 'Angolo di frontiera', text: 'Controlla 3 caselle a L: una casella, una vicina in verticale e una in orizzontale.', difficulty: 2,
    reward: { jolly: 1 }, rewardText: '+1 icona Jolly nel prossimo schieramento.',
    check: (s, p) => { const k = ctrlOf(s); return k.some((o, i) => { if (o !== p) return false; const r = Math.floor(i / 5), c = i % 5; return [at(r - 1, c), at(r + 1, c)].some((j) => j >= 0 && k[j] === p) && [at(r, c - 1), at(r, c + 1)].some((j) => j >= 0 && k[j] === p); }); } },
  { id: 2, name: 'Sentiero diagonale', text: 'Controlla 3 caselle consecutive sulla stessa diagonale.', difficulty: 3,
    reward: { village: 1 }, rewardText: 'Nel prossimo schieramento, 1 conversione in villaggio gratis.',
    check: (s, p) => { const k = ctrlOf(s); for (const [dr, dc] of [[1, 1], [1, -1]]) for (let r = 0; r < 5; r += 1) for (let c = 0; c < 5; c += 1) { const t = [0, 1, 2].map((i) => at(r + i * dr, c + i * dc)); if (t.every((j) => j >= 0 && k[j] === p)) return true; } return false; } },
  { id: 3, name: 'Riva presidiata', text: 'Controlla le 3 caselle giocabili vicine a uno stesso lago.', difficulty: 3,
    reward: { oro: 2 }, rewardText: '+2 oro, subito.',
    check: (s, p) => { const k = ctrlOf(s); return [2, 11, 12].some((lake) => { const n = neighbors(lake).filter(playable); return n.length && n.every((j) => k[j] === p); }); } },
  { id: 4, name: 'Quattro terre', text: 'Controlla almeno 1 Montagna, 1 Collina, 1 Foresta e 1 Campo.', difficulty: 3,
    reward: { oro: 2 }, rewardText: '+2 oro, subito.',
    check: (s, p) => { const k = ctrlOf(s); return [1, 2, 3, 4].every((t) => k.some((o, i) => o === p && terrainAt(i) === t)); } },
  { id: 5, name: 'Quadrato', text: 'Controlla le 4 caselle di un quadrato 2×2 senza laghi.', difficulty: 4,
    reward: { freeBuy: 4 }, rewardText: 'Prendi gratis una carta scoperta di costo massimo 4.',
    check: (s, p) => { const k = ctrlOf(s); for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if ([at(r, c), at(r + 1, c), at(r, c + 1), at(r + 1, c + 1)].every((j) => k[j] === p)) return true; return false; } },
  { id: 6, name: 'Boschi abitati', text: 'Controlla 2 Foreste con un tuo villaggio (o città) su ciascuna.', difficulty: 4,
    reward: { jolly: 2 }, rewardText: '+2 icone Jolly nel prossimo schieramento.',
    check: (s, p) => s.board.filter((cell, i) => terrainAt(i) === 3 && controller(cell) === p && developed(cell, p)).length >= 2 },
  { id: 7, name: 'Tre vette', text: 'Controlla 3 delle 4 Montagne, almeno una con un tuo villaggio o città.', difficulty: 4,
    reward: { trash: 2 }, rewardText: 'Elimina fino a 2 carte dalla mano o dagli scarti.',
    check: (s, p) => { const m = s.board.map((cell, i) => ({ cell, i })).filter(({ cell, i }) => terrainAt(i) === 1 && controller(cell) === p); return m.length >= 3 && m.some(({ cell }) => developed(cell, p)); } },
  { id: 8, name: 'Centro fortificato', text: 'Controlla una tua città e almeno 2 caselle vicine.', difficulty: 4,
    reward: { jolly: 1, village: 1 }, rewardText: '+1 icona Jolly e 1 conversione in villaggio gratis nel prossimo schieramento.',
    check: (s, p) => { const k = ctrlOf(s); return s.board.some((cell, i) => cell?.city === p && neighbors(i).filter((j) => k[j] === p).length >= 2); } },
  { id: 9, name: 'Crocevia', text: 'Controlla una casella e tutte le sue 4 vicine (solo D2 e D4).', difficulty: 5,
    reward: { city: 1 }, rewardText: 'Nel prossimo schieramento trasforma in città un tuo villaggio con almeno 1 colono, senza icone.',
    check: (s, p) => { const k = ctrlOf(s); return k.some((o, i) => o === p && neighbors(i).length === 4 && neighbors(i).every((j) => k[j] === p)); } },
  { id: 10, name: 'Due città', text: 'Possiedi 2 città su due terreni diversi.', difficulty: 5,
    reward: { oro: 4 }, rewardText: '+4 oro, subito.',
    check: (s, p) => new Set(s.board.map((cell, i) => (cell?.city === p ? terrainAt(i) : null)).filter((t) => t !== null)).size >= 2 },
];
export const objectiveById = (id) => OBJECTIVES.find((o) => o.id === id);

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
  const random = state.random || Math.random;
  let drawn = 0;
  for (let i = 0; i < amount; i += 1) {
    if (player.deck.length === 0 && player.discard.length) {
      player.deck = shuffle(player.discard, random);
      player.discard = [];
    }
    if (player.deck.length === 0) break;
    player.hand.push(player.deck.pop());
    drawn += 1;
  }
  return drawn;
}
const newCard = (state, key) => ({ id: state.nextId++, key });
const emptyBonus = () => ({ jolly: 0, village: 0, city: 0, freeBuy: 0, trash: 0 });
const log = (state, text) => { state.log.unshift(text); };
const me = (state) => state.players[state.current];

export function newGame(random = Math.random, mode = 'hotseat') {
  const state = {
    version: 9, mode, nextId: 1,
    board: GRID.flat().map((t) => (t ? emptyCell() : null)),
    market: [], marketDeck: [], marketDiscard: [], marketExhausted: false,
    junkPile: JUNK_KEY ? JUNK_CARDS[JUNK_KEY].supply : 0, resumePhase: 'actions', boughtThisTurn: false,
    objectives: { open: [], deck: [] },
    players: [0, 1].map((index) => ({
      name: index === 1 && mode === 'automa' ? 'Automa' : PLAYER_NAMES[index],
      deck: [], hand: [], discard: [], played: [], trashed: [], claimed: [], oro: 0,
      bonus: emptyBonus(), next: emptyBonus(),
    })),
    current: random() < 0.5 ? 0 : 1, first: null, turn: 1,
    phase: 'actions', deployed: false, build: null, pending: [], effect: null, coins: 0,
    winner: null, winningLine: null, endReason: null, log: [],
  };
  state.first = state.current;
  state.marketDeck = shuffle(MARKET_KEYS.flatMap((key) => Array(CARDS[key].supply).fill(key)), random);
  state.market = state.marketDeck.splice(0, 5);
  const objectiveIds = shuffle(OBJECTIVES.map((o) => o.id), random);
  state.objectives.open = objectiveIds.splice(0, 3);
  state.objectives.deck = objectiveIds;
  const starterKeys = Object.keys(STARTER_CARDS).flatMap((key) => Array(STARTER_CARDS[key].supply).fill(key));
  state.players.forEach((player, index) => {
    player.deck = shuffle(starterKeys.map((key) => newCard(state, key)), random);
    // Compensazione da testare: il primo giocatore pesca 4 carte nella prima mano.
    for (let i = 0; i < (index === state.first ? 4 : 5); i += 1) player.hand.push(player.deck.pop());
    player.oro = index === state.first ? START_ORO[0] : START_ORO[1];
  });
  log(state, `Inizia ${state.players[state.current].name} con 4 carte e ${START_ORO[0]} oro.`);
  return state;
}

// ---------- Vittoria e fine partita
function checkWinner(state) {
  if (state.winner !== null) return true;
  for (const player of [state.current, 1 - state.current]) {
    for (const line of LINES) {
      if (line.every((index) => controller(state.board[index]) === player)) {
        state.winner = player;
        state.winningLine = line;
        state.endReason = 'line';
        state.phase = 'finished';
        log(state, `${state.players[player].name} vince con quattro in fila!`);
        return true;
      }
    }
  }
  return false;
}
function finishByCount(state, reason) {
  const score = [0, 1].map((p) => [controlledCount(state.board, p), used(state.board, p, 'city'), used(state.board, p, 'vil')]);
  let winner = -1;
  for (let k = 0; k < 3 && winner === -1; k += 1) if (score[0][k] !== score[1][k]) winner = score[0][k] > score[1][k] ? 0 : 1;
  state.winner = winner;
  state.endReason = reason;
  state.phase = 'finished';
  log(state, winner === -1 ? `Partita finita (${reason}): pareggio.` : `Partita finita (${reason}): vince ${state.players[winner].name} con ${score[winner][0]} caselle.`);
}

// ---------- Fase azioni: carte Speciale
export function playSpecial(state, id) {
  if (state.phase !== 'actions') throw new Error('Ora non puoi giocare carte Speciale.');
  const player = me(state);
  const card = player.hand.find((item) => item.id === id);
  if (!card) throw new Error('La carta non è nella tua mano.');
  if (CARDS[card.key].type !== 'Speciale') throw new Error('Questa carta non è una Speciale: usala per schierare o come monete.');
  player.hand = player.hand.filter((item) => item !== card);
  player.played.push(card);
  log(state, `${player.name} gioca ${CARDS[card.key].name}.`);
  state.pending.push(...CARDS[card.key].effects.map((code) => ({ code, origin: null, source: CARDS[card.key].name })));
  resolvePending(state);
  return state;
}

// ---------- Schieramento
export function deployBudget(state, ids, index) {
  const terrain = terrainAt(index);
  const player = me(state);
  const cards = ids.map((id) => player.hand.find((item) => item.id === id));
  if (cards.some((item) => !item)) throw new Error('Una carta selezionata non è nella mano.');
  if (cards.some((item) => CARDS[item.key].type !== 'Icone')) throw new Error('Per schierare usa solo carte con icone.');
  if (cards.some((item) => !(CARDS[item.key].icons[terrain] || CARDS[item.key].icons.J))) throw new Error(`Tutte le carte devono avere l’icona ${TERRAINS[terrain].name} o Jolly.`);
  const icons = cards.reduce((sum, item) => sum + (CARDS[item.key].icons[terrain] || 0) + (CARDS[item.key].icons.J || 0), 0);
  const freeVillage = cards.filter((item) => CARDS[item.key].effects.includes('FONDAZIONE')).length;
  return { cards, icons: icons + player.bonus.jolly, freeVillage: freeVillage + player.bonus.village, freeCity: player.bonus.city };
}
export const hasDeployBonus = (state) => { const b = me(state).bonus; return b.jolly + b.village + b.city > 0; };

export function deploy(state, ids, index) {
  if (state.phase !== 'actions') throw new Error('Ora non puoi schierare.');
  if (state.deployed) throw new Error('Hai già schierato in questo turno.');
  if (!Number.isInteger(index) || !playable(index)) throw new Error('Scegli una casella senza lago.');
  if (state.board[index].city !== null) throw new Error('La casella è chiusa da una città.');
  if (!ids.length && !hasDeployBonus(state)) throw new Error('Seleziona le carte con il terreno della casella.');
  const budget = deployBudget(state, ids, index);
  const player = me(state);
  player.hand = player.hand.filter((item) => !ids.includes(item.id));
  player.played.push(...budget.cards);
  player.bonus.jolly = 0; player.bonus.village = 0; player.bonus.city = 0;
  state.deployed = true;
  state.build = { cell: index, icons: budget.icons, freeVillage: budget.freeVillage, freeCity: budget.freeCity, effects: budget.cards.flatMap((item) => CARDS[item.key].effects.filter((code) => code !== 'FONDAZIONE').map((code) => ({ code, origin: index, source: CARDS[item.key].name }))) };
  state.phase = 'build';
  log(state, `${player.name} schiera in ${coordOf(index)} con ${budget.icons} icone.`);
  return state;
}

export function buildOptions(state) {
  const b = state.build;
  if (state.phase !== 'build' || !b) return [];
  const p = state.current;
  const cell = state.board[b.cell];
  return [
    { kind: 'col', label: 'Piazza colono', cost: '1 icona', enabled: b.icons > 0 && canBuild(state.board, b.cell, p, 'col') },
    { kind: 'vil', label: 'Villaggio (2 coloni)', cost: b.freeVillage ? 'gratis' : '1 icona', enabled: (b.freeVillage > 0 || b.icons > 0) && canBuild(state.board, b.cell, p, 'vil') },
    { kind: 'city', label: 'Città (villaggio + 3 coloni)', cost: '1 icona', enabled: b.icons > 0 && canBuild(state.board, b.cell, p, 'city') },
    ...(b.freeCity ? [{ kind: 'cityPrize', label: 'Città (premio Crocevia)', cost: 'villaggio + 1 colono', enabled: canBuild(state.board, b.cell, p, 'cityPrize') && !(cell.city !== null) }] : []),
  ];
}

export function buildAction(state, kind) {
  const option = buildOptions(state).find((o) => o.kind === kind);
  if (!option || !option.enabled) throw new Error('Questa costruzione non è possibile ora.');
  const b = state.build;
  if (kind === 'vil' && b.freeVillage > 0) b.freeVillage -= 1;
  else if (kind === 'cityPrize') b.freeCity = 0;
  else b.icons -= 1;
  applyBuild(state.board, b.cell, state.current, kind);
  const names = { col: 'piazza un colono', vil: 'costruisce un villaggio', city: 'fonda una città', cityPrize: 'fonda una città (premio)' };
  log(state, `${me(state).name} ${names[kind]} in ${coordOf(b.cell)}.`);
  if (checkWinner(state)) return state;
  return state;
}

export function finishBuild(state) {
  if (state.phase !== 'build') throw new Error('Non stai schierando.');
  const b = state.build;
  if (b.icons > 0) log(state, `${b.icons} ${b.icons === 1 ? 'icona non spesa si perde' : 'icone non spese si perdono'}.`);
  state.pending.push(...b.effects);
  state.lastDeploy = b.cell;
  state.build = null;
  state.phase = 'actions';
  resolvePending(state);
  return state;
}

// ---------- Effetti (parole chiave con numero: PESCA1, RIMUOVI2, MUOVI2, RINFORZA1, ORO2…)
export function parseEffect(code) {
  const m = /^([A-Z]+?)(\d)?$/.exec(code);
  return { kind: m ? m[1] : code, n: m && m[2] ? Number(m[2]) : 1 };
}

export function effectTargets(state) {
  const e = state.effect;
  if (!e) return [];
  const p = state.current, o = 1 - p, board = state.board, player = me(state);
  const cells = board.map((cell, i) => ({ cell, i })).filter(({ cell }) => cell && cell.city === null);
  switch (e.kind) {
    case 'RIMUOVI': return cells.filter(({ cell }) => cell.col[o] > 0).map(({ i }) => i);
    case 'ASSEDIO': return cells.filter(({ cell }) => cell.vil[o] > 0).map(({ i }) => i);
    case 'MUOVI':
      if (e.from === undefined) return cells.filter(({ cell, i }) => cell.col[p] > 0 && neighbors(i).some((j) => board[j] && board[j].city === null && hasPiece(board[j], p))).map(({ i }) => i);
      return neighbors(e.from).filter((j) => board[j] && board[j].city === null && hasPiece(board[j], p));
    case 'RINFORZA':
      if (reserveLeft(board, p, 'col') <= 0) return [];
      return cells.filter(({ cell }) => hasPiece(cell, p)).map(({ i }) => i);
    case 'ELIMINA': return [...player.hand, ...player.discard].map((item) => item.id);
    case 'CARTOGRAFO': return e.cards.map((item) => item.id);
    case 'RICAMBIO': return [...player.hand.map((item) => item.id), ...state.market.map((_, i) => `m${i}`)];
    default: return [];
  }
}

function startEffect(state, item) {
  const player = me(state);
  const { kind, n } = parseEffect(item.code);
  const name = EFFECTS[item.code]?.name || item.code;
  if (kind === 'PESCA') {
    const drawn = draw(state, player, n);
    log(state, `${player.name} pesca ${drawn} ${drawn === 1 ? 'carta' : 'carte'} (${item.source}).`);
    return false;
  }
  if (kind === 'ORO') {
    player.oro += n;
    log(state, `${player.name} prende ${n} oro (${item.source}).`);
    return false;
  }
  if (kind === 'TRIBUTO') {
    const coins = used(state.board, state.current, 'vil') + 2 * used(state.board, state.current, 'city');
    state.coins += coins;
    log(state, `${player.name} riscuote ${coins} monete di tributo.`);
    return false;
  }
  if (kind === 'FONDAZIONE') return false;
  if (kind === 'SABOTA') {
    const rival = state.players[1 - state.current];
    let given = 0;
    for (let i = 0; i < n && state.junkPile > 0 && JUNK_KEY; i += 1) { rival.discard.push(newCard(state, JUNK_KEY)); state.junkPile -= 1; given += 1; }
    log(state, given ? `${player.name} mette ${given} ${given === 1 ? 'Sabotatore' : 'Sabotatori'} negli scarti di ${rival.name}.` : 'Non ci sono più Sabotatori.');
    return false;
  }
  const effect = { ...item, kind, n, name, done: 0 };
  if (kind === 'CARTOGRAFO') {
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
  while (state.pending.length && state.winner === null) {
    const item = state.pending.shift();
    if (startEffect(state, item)) return;
  }
  if (state.winner !== null) return;
  state.phase = state.resumePhase || 'actions';
  if (state.phase === 'purchase' && me(state).hand.length) spendHand(state);
}

function closeEffect(state) {
  state.effect = null;
  if (checkWinner(state)) return;
  state.phase = state.resumePhase || 'actions';
  resolvePending(state);
}

function refillMarket(state) {
  if (state.marketDeck.length) state.market.push(state.marketDeck.shift());
  else state.marketExhausted = true;
}

export function chooseTarget(state, target) {
  if (state.phase !== 'effect') throw new Error('Non c’è un effetto da risolvere.');
  const e = state.effect;
  if (!effectTargets(state).includes(target)) throw new Error('Bersaglio non valido.');
  const p = state.current, o = 1 - p, board = state.board, player = me(state);
  switch (e.kind) {
    case 'RIMUOVI': board[target].col[o] -= 1; log(state, `${player.name} rimuove 1 colono avversario in ${coordOf(target)}.`); break;
    case 'ASSEDIO':
      board[target].vil[o] = 0;
      if (reserveLeft(board, o, 'col') > 0) board[target].col[o] += 1;
      log(state, `${player.name} assedia il villaggio in ${coordOf(target)}.`);
      break;
    case 'MUOVI':
      if (e.from === undefined) { e.from = target; return state; }
      board[e.from].col[p] -= 1; board[target].col[p] += 1;
      log(state, `${player.name} sposta un colono da ${coordOf(e.from)} a ${coordOf(target)}.`);
      e.from = undefined;
      break;
    case 'RINFORZA': board[target].col[p] += 1; log(state, `${player.name} rinforza ${coordOf(target)} con un colono.`); break;
    case 'ELIMINA': {
      const card = player.hand.find((item) => item.id === target) || player.discard.find((item) => item.id === target);
      player.hand = player.hand.filter((item) => item.id !== target);
      player.discard = player.discard.filter((item) => item.id !== target);
      player.trashed.push(card);
      log(state, `${player.name} elimina ${CARDS[card.key].name} dal mazzo.`);
      break;
    }
    case 'CARTOGRAFO': {
      const card = e.cards.find((item) => item.id === target);
      player.hand.push(card);
      player.deck.push(...e.cards.filter((item) => item !== card));
      log(state, `${player.name} prende ${CARDS[card.key].name} dal Cartografo.`);
      break;
    }
    case 'RICAMBIO':
      if (typeof target === 'string') {
        const [key] = state.market.splice(Number(target.slice(1)), 1);
        state.marketDiscard.push(key);
        refillMarket(state);
        log(state, `${player.name} scarta ${CARDS[key].name} dal mercato.`);
      } else {
        const card = player.hand.find((item) => item.id === target);
        player.hand = player.hand.filter((item) => item !== card);
        player.discard.push(card);
        draw(state, player, 1);
        log(state, `${player.name} cambia ${CARDS[card.key].name} con una nuova carta.`);
      }
      break;
    default: break;
  }
  e.done += 1;
  if (checkWinner(state)) return state;
  if (e.done < e.n && effectTargets(state).length) return state;
  closeEffect(state);
  return state;
}

export function skipEffect(state) {
  if (state.phase !== 'effect') throw new Error('Non c’è un effetto da saltare.');
  const e = state.effect;
  if (e.kind === 'CARTOGRAFO') me(state).deck.push(...e.cards);
  closeEffect(state);
  return state;
}

// ---------- Acquisti
// Negli acquisti tutte le carte rimaste in mano si spendono per la parte sotto: monete ed effetti sotto.
function spendHand(state) {
  const player = me(state);
  const cards = player.hand;
  if (!cards.length) return;
  player.hand = [];
  player.played.push(...cards);
  const coins = cards.reduce((sum, item) => sum + CARDS[item.key].coins, 0);
  state.coins += coins;
  for (const item of cards) {
    for (const code of CARDS[item.key].bottom || []) state.pending.push({ code, origin: null, source: CARDS[item.key].name });
  }
  resolvePending(state);
}
export function toPurchase(state) {
  if (state.phase !== 'actions') throw new Error('Concludi prima gli effetti in corso.');
  state.phase = 'purchase';
  state.resumePhase = 'purchase';
  spendHand(state);
  return state;
}
export function spendCards(state) { spendHand(state); return state; }
export function canBuy(state, key) {
  const cost = CARDS[key].cost;
  return state.phase === 'purchase' && state.market.includes(key) && (me(state).bonus.freeBuy >= cost || state.coins + me(state).oro >= cost);
}
export function buy(state, key) {
  if (state.phase !== 'purchase') throw new Error('Ora non puoi acquistare.');
  if (!state.market.includes(key)) throw new Error('Carta non disponibile nel mercato.');
  const player = me(state);
  const cost = CARDS[key].cost;
  let free = false;
  if (player.bonus.freeBuy >= cost) { player.bonus.freeBuy = 0; free = true; }
  else if (state.coins + player.oro >= cost) {
    const fromOro = Math.max(0, cost - state.coins);
    state.coins = Math.max(0, state.coins - cost);
    player.oro -= fromOro;
  } else throw new Error(`Servono ${cost} monete; hai ${state.coins} monete e ${player.oro} oro.`);
  player.deck.push(newCard(state, key));
  state.market.splice(state.market.indexOf(key), 1);
  refillMarket(state);
  state.boughtThisTurn = true;
  log(state, `${player.name} ${free ? 'prende gratis' : 'acquista'} ${CARDS[key].name}${free ? '' : ` per ${cost}`}.`);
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
export function claimableObjectives(state) {
  return state.objectives.open.filter((id) => objectiveById(id).check(state, state.current));
}
function startTurn(state) {
  const player = me(state);
  const next = player.next;
  for (const key of ['jolly', 'village', 'city', 'trash']) player.bonus[key] += next[key];
  player.bonus.freeBuy = Math.max(player.bonus.freeBuy, next.freeBuy);
  player.next = emptyBonus();
  state.coins = 0;
  state.deployed = false;
  state.lastDeploy = null;
  state.boughtThisTurn = false;
  state.resumePhase = 'actions';
  state.phase = 'actions';
  const trash = player.bonus.trash;
  player.bonus.trash = 0;
  for (let i = 0; i < trash; i += 1) state.pending.push({ code: 'ELIMINA1', origin: null, source: 'Tre vette' });
  resolvePending(state);
}
export function endTurn(state, claimId = null) {
  if (state.phase !== 'end') throw new Error('Concludi prima le azioni del turno.');
  const player = me(state);
  if (claimId !== null) {
    if (!claimableObjectives(state).includes(claimId)) throw new Error('Non soddisfi questo obiettivo.');
    const objective = objectiveById(claimId);
    for (const [key, value] of Object.entries(objective.reward)) {
      if (key === 'oro') player.oro += value;
      else player.next[key] = key === 'freeBuy' ? Math.max(player.next[key], value) : player.next[key] + value;
    }
    player.claimed.push(claimId);
    state.objectives.open = state.objectives.open.filter((id) => id !== claimId);
    if (state.objectives.deck.length) state.objectives.open.push(state.objectives.deck.shift());
    log(state, `${player.name} reclama «${objective.name}».`);
  }
  player.discard.push(...player.hand, ...player.played);
  player.hand = [];
  player.played = [];
  player.bonus.jolly = 0; player.bonus.village = 0; player.bonus.city = 0;
  state.coins = 0;
  draw(state, player, 5);
  const noColonists = [0, 1].some((p) => reserveLeft(state.board, p, 'col') === 0);
  if (noColonists) { finishByCount(state, 'coloni esauriti'); return state; }
  if (state.marketExhausted) { finishByCount(state, 'mercato esaurito'); return state; }
  state.current = 1 - state.current;
  if (state.current === state.first) state.turn += 1;
  log(state, `Turno di ${me(state).name}.`);
  startTurn(state);
  return state;
}
