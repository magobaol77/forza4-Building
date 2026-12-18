import { LINES, CARDS, EFFECTS, DISCS, parseEffect, terrainAt, isLake, topOf, discsOnBoard, reserveLeft, placeCost, canStack, winningShape,
  secondPlacementOk, canDeploy, deploy, deployBudget, buildAction, finishBuild, playSpecial, effectTargets, chooseTarget, skipEffect,
  toPurchase, buy, canBuy, finishPurchase, endTurn } from './engine.mjs';

// Automa per le regole 1.2: valuta le file di quattro, l'altezza delle pile e le minacce dell'avversario.
const LINE_OURS = [0, 1, 5, 30, 1000];
const LINE_THEIRS = [0, 1, 6, 70, 1000];
const cloneState = (state) => JSON.parse(JSON.stringify(state));

export function boardValue(board, me) {
  const tops = board.map(topOf);
  let value = 0;
  for (const line of LINES) {
    let ours = 0, theirs = 0;
    for (const i of line) { if (tops[i] === me) ours += 1; else if (tops[i] === 1 - me) theirs += 1; }
    if (!theirs) value += LINE_OURS[ours];
    if (!ours) value -= LINE_THEIRS[theirs];
  }
  board.forEach((cell, i) => {
    const top = tops[i];
    if (top === null) return;
    const guard = 0.5 + 0.45 * Math.min(cell.stack.length, 4);
    value += top === me ? guard : -guard;
  });
  value += 0.15 * (discsOnBoard(board, me) - discsOnBoard(board, 1 - me));
  if (reserveLeft(board, me) === 0) value += 5000;
  return value;
}
const valueFor = (state, p) => {
  const win = state.t.skipWin ? null : winningShape(state.board, p, state.t.winMods);
  return boardValue(state.board, p) + (win ? 1e5 : 0);
};

const cardWorth = (key) => {
  const card = CARDS[key];
  if (card.type === 'Sabotatore') return -2;
  const icons = Object.entries(card.icons).reduce((s, [t, n]) => s + n * (t === 'J' ? 1.6 : 1), 0);
  const fx = card.effects.reduce((s, code) => s + (typeof EFFECTS[code]?.value === 'number' ? EFFECTS[code].value : 2.5), 0);
  return icons * 1.1 + card.coins * 0.7 + fx;
};

// ---------- Piazzamento: prova ogni territorio, ogni combinazione di carte, guerra sì/no e quanti dischi
function simulateBuild(board, index, me, icons, war) {
  const results = [];
  const variants = [false];
  const cell = board[index];
  if (war && cell.stack.length && topOf(cell) !== me && icons >= cell.stack.length) variants.push(true);
  for (const remove of variants) {
    const b = board.map((c) => ({ stack: [...c.stack] }));
    let left = icons;
    const steps = [];
    if (remove) { left -= b[index].stack.length; b[index].stack.pop(); steps.push('remove'); }
    let reserve = DISCS - discsOnBoard(b, me);
    results.push({ board: b.map((c) => ({ stack: [...c.stack] })), steps: [...steps] });
    while (reserve > 0 && canStack(b, index) && left >= placeCost(b, index)) {
      left -= placeCost(b, index);
      b[index].stack.push(me);
      reserve -= 1;
      steps.push('place');
      results.push({ board: b.map((c) => ({ stack: [...c.stack] })), steps: [...steps] });
    }
  }
  return results.filter((r) => r.steps.length);
}

export function planDeploy(state) {
  if (!canDeploy(state)) return null;
  const me = state.current;
  const hand = state.players[me].hand.filter((item) => CARDS[item.key].type === 'Icone');
  const baseline = valueFor(state, me);
  let best = null;
  for (let index = 0; index < 25; index += 1) {
    if (!secondPlacementOk(state, index) || !canStack(state.board, index)) continue;
    const terrain = terrainAt(index);
    const usable = hand.filter((item) => {
      const ic = CARDS[item.key].icons;
      return ic.J || (terrain && ic[terrain]) || [1, 2, 3, 4].some((t) => t !== terrain && state.t.conv[t] > 0 && ic[t]);
    });
    if (!usable.length) continue;
    for (let mask = 1; mask < 2 ** usable.length; mask += 1) {
      const cards = usable.filter((_, i) => mask & (1 << i));
      let budget;
      try { budget = deployBudget(state, cards.map((item) => item.id), index); } catch { continue; }
      if (isLake(index) && budget.icons < 3) continue;
      const cost = cards.reduce((s, item) => s + CARDS[item.key].coins, 0) * 0.55 + cards.length * 0.1;
      for (const option of simulateBuild(state.board, index, me, budget.icons, budget.war)) {
        const trial = { ...state, board: option.board };
        const score = valueFor(trial, me) - baseline - cost;
        if (!best || score > best.score) best = { score, index, ids: cards.map((item) => item.id), steps: option.steps };
      }
    }
  }
  return best && best.score > 0.3 ? best : null;
}
function runDeploy(state, plan) {
  deploy(state, plan.ids, plan.index);
  for (const step of plan.steps) buildAction(state, step);
  finishBuild(state);
}

// ---------- Effetti con bersaglio
function resolveEffect(state) {
  const e = state.effect;
  const p = state.current;
  const player = state.players[p];
  const targets = effectTargets(state);
  if (e.kind === 'ELIMINA') {
    const total = player.deck.length + player.hand.length + player.discard.length + player.played.length;
    const pick = [...player.hand, ...player.discard].filter((item) => targets.includes(item.id))
      .sort((a, b) => cardWorth(a.key) - cardWorth(b.key))[0];
    if (!pick || (total <= 9 && cardWorth(pick.key) > 0) || cardWorth(pick.key) > 2.6) return skipEffect(state);
    return chooseTarget(state, pick.id);
  }
  if (e.kind === 'SCRUTA') {
    const pick = [...e.cards].sort((a, b) => cardWorth(b.key) - cardWorth(a.key))[0];
    return chooseTarget(state, pick.id);
  }
  const baseline = valueFor(state, p);
  let best = { gain: -Infinity, target: null };
  for (const target of targets) {
    const trial = cloneState(state);
    chooseTarget(trial, target);
    if (e.kind === 'SPOSTA' && trial.phase === 'effect') {
      for (const dest of effectTargets(trial)) {
        const t2 = cloneState(trial);
        chooseTarget(t2, dest);
        const g2 = valueFor(t2, p) - baseline;
        if (g2 > best.gain) best = { gain: g2, target, dest };
      }
      continue;
    }
    const gain = valueFor(trial, p) - baseline;
    if (gain > best.gain) best = { gain, target };
  }
  if (best.target === null || (best.gain <= 0 && e.kind !== 'SCAMBIA' && e.kind !== 'RIBALTA')) return skipEffect(state);
  chooseTarget(state, best.target);
  if (best.dest !== undefined && state.phase === 'effect') chooseTarget(state, best.dest);
  return state;
}
function settle(state) {
  let guard = 0;
  while (state.phase === 'effect' && guard < 40) { resolveEffect(state); guard += 1; }
}

// ---------- Speciali
const ECONOMY = ['PESCA', 'SCRUTA', 'ORO', 'MANO', 'RENDITA', 'SABOTA', 'SABOTA_TOP', 'JOLLY', 'WIN_MONT', 'WIN_HILL', 'WIN_EDGE'];
function specialGain(state, item) {
  const kinds = CARDS[item.key].effects.map((code) => parseEffect(code).kind);
  const p = state.current;
  const count = (test) => state.board.filter((cell, i) => topOf(cell) === p && test(i)).length;
  if (kinds.includes('DRAW_HILL') || kinds.includes('ORO_HILL')) return count((i) => terrainAt(i) === 2) * 1.5 - 0.7;
  if (kinds.includes('DRAW_MOUNT')) return count((i) => terrainAt(i) === 1) * 1.5 - 0.7;
  if (kinds.includes('ORO_FOREST')) return count((i) => terrainAt(i) === 3) * 1.5 - 0.7;
  if (kinds.includes('DRAW_EDGE')) return count((i) => i < 5 || i > 19 || i % 5 === 0 || i % 5 === 4) * 1.5 - 0.7;
  if (kinds.some((k) => ECONOMY.includes(k))) return 2;
  if (kinds.includes('ELIMINA')) {
    const player = state.players[p];
    return [...player.hand, ...player.discard].some((c) => c.id !== item.id && cardWorth(c.key) < 2.2) ? 1.5 : -1;
  }
  if (kinds.some((k) => k.startsWith('PLACE_'))) return canDeploy(state) ? 1.2 : -1;
  // Effetti sulla plancia: simula.
  const trial = cloneState(state);
  const before = valueFor(trial, p);
  try { playSpecial(trial, item.id); } catch { return -Infinity; }
  settle(trial);
  let gain = valueFor(trial, p) - before;
  if (kinds.includes('SCAMBIA') || kinds.includes('RIBALTA')) {
    const plan = planDeploy(state);
    gain -= plan ? plan.score : 0;
  }
  return gain;
}
function playSpecials(state) {
  const p = state.current;
  for (let guard = 0; guard < 12 && state.phase === 'actions'; guard += 1) {
    const options = state.players[p].hand.filter((item) => CARDS[item.key].type === 'Speciale')
      .map((item) => ({ item, gain: specialGain(state, item) }))
      .filter((o) => o.gain > 0.8)
      .sort((a, b) => b.gain - a.gain);
    if (!options.length) return;
    playSpecial(state, options[0].item.id);
    settle(state);
  }
}

// ---------- Turno completo
export function playAutoTurn(state) {
  settle(state);
  playSpecials(state);
  for (let i = 0; i < 2; i += 1) {
    const plan = planDeploy(state);
    if (!plan) break;
    runDeploy(state, plan);
    playSpecials(state);
  }
  toPurchase(state);
  settle(state);
  const player = state.players[state.current];
  for (let guard = 0; guard < 10; guard += 1) {
    const options = state.market.filter((key) => canBuy(state, key))
      .filter((key) => CARDS[key].cost <= state.coins || cardWorth(key) >= 3.5)
      .sort((a, b) => CARDS[b].cost - CARDS[a].cost || cardWorth(b) - cardWorth(a));
    if (!options.length) break;
    buy(state, options[0]);
  }
  void player;
  finishPurchase(state);
  endTurn(state);
  return state;
}

export function playAutomaTurn(state) {
  if (state.mode !== 'automa' || state.current !== 1 || state.winner !== null) throw new Error('Non è il turno dell’automa.');
  return playAutoTurn(state);
}
