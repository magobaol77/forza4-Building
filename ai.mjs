import { LINES, CARDS, DISCS, parseEffect, terrainAt, isLake, topOf, discsOnBoard, reserveLeft, placeCost, winningShape, useBoard,
  secondPlacementOk, canDeploy, deploy, deployBudget, buildAction, finishBuild, playSpecial, effectTargets, chooseTarget, skipEffect,
  canAttack, attack, attackTargets, swordsOf, hasIcons, isPermanent, isPlayable, tableWinCodes, winModsFor, adjacentToLake, isEdge,
  toPurchase, buy, canBuy, finishPurchase, endTurn , canBuySpecial, buySpecial } from './engine.mjs';

// Automa per le regole 1.3: file di quattro, altezza delle pile, spade e permanenti.
const LINE_OURS = [0, 1, 5, 30, 1000];
const LINE_THEIRS = [0, 1, 6, 70, 1000];
const cloneState = (state) => JSON.parse(JSON.stringify(state));

export function boardValue(board, me) {
  const tops = board.map(topOf);
  let value = 0;
  for (const line of LINES) {
    let ours = 0, theirs = 0, blocked = false;
    for (const i of line) {
      if (tops[i] === me) ours += 1; else if (tops[i] === 1 - me) theirs += 1; else if (isLake(i)) blocked = true;
    }
    if (blocked) continue;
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
// Valore di una posizione: plancia, minaccia delle vittorie alternative dell'avversario e vittoria immediata.
const valueFor = (state, p) => {
  const win = state.t.skipWin && p === state.current ? null : winningShape(state.board, p, winModsFor(state, p));
  const oppMods = tableWinCodes(state.players[1 - p]);
  const oppWin = winningShape(state.board, 1 - p, oppMods);
  return boardValue(state.board, p) + (win ? 1e5 : 0) - (oppWin ? 400 : 0) - 6 * oppMods.length;
};

export const cardWorth = (key) => {
  const card = CARDS[key];
  if (card.type === 'Sabotatore') return -2;
  if (typeof card.value === 'number') return card.value;
  return 1;
};

// ---------- Piazzamento
function simulateBuild(board, index, me, icons) {
  const results = [];
  const b = board.map((c) => ({ stack: [...c.stack] }));
  let left = icons;
  let reserve = DISCS - discsOnBoard(b, me);
  const steps = [];
  while (reserve > 0 && left >= placeCost(b, index)) {
    if (isLake(index) && b[index].stack.length && b[index].stack[b[index].stack.length - 1] === me) break; // il lago è già tuo
    left -= placeCost(b, index);
    b[index].stack.push(me);
    reserve -= 1;
    steps.push('place');
    results.push({ board: b.map((c) => ({ stack: [...c.stack] })), steps: [...steps] });
  }
  return results;
}
const handCost = (cards) => cards.reduce((s, item) => s + CARDS[item.key].coins, 0) * 0.55 + cards.length * 0.1;
function subsets(list, max = 8) {
  const items = list.slice(0, max);
  const out = [];
  for (let mask = 1; mask < 2 ** items.length; mask += 1) out.push(items.filter((_, i) => mask & (1 << i)));
  return out;
}

export function planDeploy(state) {
  if (!canDeploy(state)) return null;
  useBoard(state);
  const me = state.current;
  const hand = state.players[me].hand.filter((item) => hasIcons(item.key) && !isPermanent(item.key));
  const baseline = valueFor(state, me);
  let best = null;
  for (let index = 0; index < state.board.length; index += 1) {
    if (!secondPlacementOk(state, index)) continue;
    const terrain = terrainAt(index);
    const usable = hand.filter((item) => {
      const ic = CARDS[item.key].icons;
      if (!terrain) return ic.L;
      return ic.J || ic[terrain] || [1, 2, 3, 4].some((t) => t !== terrain && state.t.conv[t] > 0 && ic[t]);
    });
    for (const cards of subsets(usable)) {
      let budget;
      try { budget = deployBudget(state, cards.map((item) => item.id), index); } catch { continue; }
      const swordLoss = cards.reduce((s, item) => s + swordsOf(item.key), 0) * 0.8;
      for (const option of simulateBuild(state.board, index, me, budget.icons)) {
        const trial = { ...state, board: option.board };
        const score = valueFor(trial, me) - baseline - handCost(cards) - swordLoss;
        if (!best || score > best.score) best = { score, index, ids: cards.map((item) => item.id), steps: option.steps };
      }
    }
  }
  return best && best.score > 0.3 ? best : null;
}

// ---------- Attacco
export function planAttack(state) {
  if (!canAttack(state)) return null;
  useBoard(state);
  const me = state.current;
  const swordCards = state.players[me].hand.filter((item) => swordsOf(item.key) && !isPermanent(item.key));
  const options = [[], ...subsets(swordCards, 6)];
  const baseline = valueFor(state, me);
  let best = null;
  for (const cards of options) {
    const swords = cards.reduce((s, item) => s + swordsOf(item.key), 0) + state.t.permSwords;
    if (!swords) continue;
    for (const target of attackTargets(state, swords)) {
      const trial = cloneState(state);
      try { attack(trial, cards.map((c) => c.id), target); } catch { continue; }
      let gain = valueFor(trial, me) - baseline;
      if (typeof target === 'string') {
        const card = state.players[1 - me].table.find((c) => `p${c.id}` === target);
        gain += cardWorth(card.key) * 1.5 + (CARDS[card.key].effects.some((e) => e.startsWith('WIN_')) ? 25 : 0);
      }
      const iconLoss = cards.reduce((s, item) => s + (hasIcons(item.key) ? 0.8 : 0), 0);
      const score = gain - handCost(cards) - iconLoss;
      if (!best || score > best.score) best = { score, ids: cards.map((c) => c.id), target };
    }
  }
  return best && best.score > 0.5 ? best : null;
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
    if (!pick || (total <= 9 && cardWorth(pick.key) > 0) || cardWorth(pick.key) > 1.6) return skipEffect(state);
    return chooseTarget(state, pick.id);
  }
  if (e.kind === 'SCARTA') {
    // Scarta dalla mano la carta peggiore, se vale poco; altrimenti salta.
    const pick = player.hand.filter((item) => targets.includes(item.id)).sort((a, b) => cardWorth(a.key) - cardWorth(b.key))[0];
    if (!pick || cardWorth(pick.key) > 1) return skipEffect(state);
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
    if ((e.kind === 'SPOSTA' || e.kind === 'SPOSTA_OPP') && trial.phase === 'effect') {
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
  const forced = ['SCAMBIA', 'RIBALTA', 'LAGO'].includes(e.kind);
  if (best.target === null || (best.gain <= 0 && !forced)) return skipEffect(state);
  chooseTarget(state, best.target);
  if (best.dest !== undefined && state.phase === 'effect') chooseTarget(state, best.dest);
  return state;
}
function settle(state) {
  let guard = 0;
  while (state.phase === 'effect' && guard < 40) { resolveEffect(state); guard += 1; }
}

// ---------- Speciali e permanenti
const ECONOMY = ['PESCA', 'SCRUTA', 'ORO', 'SABOTA', 'SABOTA_TOP', 'JOLLY'];
function specialGain(state, item) {
  const card = CARDS[item.key];
  const kinds = card.effects.map((code) => parseEffect(code).kind);
  const p = state.current;
  const count = (test) => state.board.filter((cell, i) => topOf(cell) === p && test(i)).length;
  if (card.permanent) return 3 + (kinds.some((k) => k.startsWith('WIN_')) ? 10 : 0);
  if (kinds.includes('DRAW_HILL') || kinds.includes('ORO_HILL')) return count((i) => terrainAt(i) === 2) * 1.5 - 0.7;
  if (kinds.includes('DRAW_MOUNT')) return count((i) => terrainAt(i) === 1) * 1.5 - 0.7;
  if (kinds.includes('ORO_FOREST')) return count((i) => terrainAt(i) === 3) * 1.5 - 0.7;
  if (kinds.includes('ORO_FIELD')) return count((i) => terrainAt(i) === 4) * 1.5 - 0.7;
  if (kinds.includes('SCARTA')) return 0.5;
  if (kinds.includes('SABOTA_MOUNT')) return count((i) => terrainAt(i) === 1) * 1.6 - 0.7;
  if (kinds.includes('DRAW_EDGE')) return count(isEdge) * 1.5 - 0.7;
  if (kinds.includes('DRAW_LAKE')) return count(adjacentToLake) * 1.5 - 0.7;
  if (kinds.includes('WIN_TRIS7')) return state.players[p].oro >= 6 ? 3 : 0.3;
  if (kinds.some((k) => k.startsWith('WIN_'))) return 2.5;
  if (kinds.includes('LAGO_ICONS')) return canDeploy(state) && state.board.some((c, i) => terrainAt(i) === 0 && !c.stack.length) ? 1 : -1;
  if (kinds.includes('ELIMINA')) {
    const player = state.players[p];
    const weak = [...player.hand, ...player.discard].some((c) => c.id !== item.id && cardWorth(c.key) < 1.6);
    return weak || kinds.some((k) => ECONOMY.includes(k)) ? 1.5 : -1;
  }
  if (kinds.some((k) => ECONOMY.includes(k))) return 2;
  if (kinds.some((k) => k.startsWith('PLACE_'))) return canDeploy(state) ? 1.2 : -1;
  // Effetti sulla plancia (Pescatore, Scambia…): simula e confronta con il piazzamento che si perde.
  const trial = cloneState(state);
  const before = valueFor(trial, p);
  try { playSpecial(trial, item.id); } catch { return -Infinity; }
  settle(trial);
  let gain = valueFor(trial, p) - before;
  if (trial.t.noPlace && !state.t.noPlace) {
    const plan = planDeploy(state);
    gain -= plan ? plan.score : 0;
  }
  return gain;
}

// ---------- Turno completo, registrato passo per passo per mostrarlo a schermo
export function playAutoTurn(state, record = () => {}) {
  useBoard(state);
  const p = state.current;
  const me = state.players[p];
  const step = (label, keys = []) => record(cloneState(state), label, keys);
  settle(state);
  const playSpecials = () => {
    for (let guard = 0; guard < 12 && state.phase === 'actions'; guard += 1) {
      const options = me.hand.filter((item) => isPlayable(item.key))
        .map((item) => ({ item, gain: specialGain(state, item) }))
        .filter((o) => o.gain > 0.8)
        .sort((a, b) => b.gain - a.gain);
      if (!options.length) return;
      const { item } = options[0];
      playSpecial(state, item.id);
      settle(state);
      step(CARDS[item.key].permanent ? `mette a tavola ${CARDS[item.key].name}` : `gioca ${CARDS[item.key].name}`, [item.key]);
    }
  };
  const tryAttack = () => {
    const plan = planAttack(state);
    if (!plan) return;
    const keys = plan.ids.map((id) => me.hand.find((c) => c.id === id).key);
    attack(state, plan.ids, plan.target);
    step(`attacca con le spade`, keys);
  };
  playSpecials();
  if (state.winner !== null) return state;
  tryAttack();
  for (let i = 0; i < 2; i += 1) {
    const plan = planDeploy(state);
    if (!plan) break;
    const keys = plan.ids.map((id) => me.hand.find((c) => c.id === id).key);
    deploy(state, plan.ids, plan.index);
    for (const s of plan.steps) buildAction(state, s);
    finishBuild(state);
    step(`piazza ${plan.steps.length} ${plan.steps.length === 1 ? 'disco' : 'dischi'}`, keys);
    playSpecials();
  }
  tryAttack();
  const spent = me.hand.map((c) => c.key);
  toPurchase(state);
  settle(state);
  if (spent.length) step(`spende ${spent.length} ${spent.length === 1 ? 'carta' : 'carte'}: ${state.coins} monete`, spent);
  // Mazzo speciale: la compra appena può (prima le condizioni di vittoria). Finché ce n'è una nel pool, tiene l'oro da parte.
  const wanted = [...(state.special || [])].sort((x, y) => CARDS[x].cost - CARDS[y].cost);
  for (const key of wanted) {
    if (!canBuySpecial(state, key)) continue;
    buySpecial(state, key);
    step(`compra ${CARDS[key].name} dal Mazzo speciale`, [key]);
  }
  const saving = (state.special || []).length > 0;
  for (let guard = 0; guard < 10; guard += 1) {
    const options = state.market.filter((key) => canBuy(state, key))
      .filter((key) => CARDS[key].cost <= state.coins || (!saving && cardWorth(key) >= 3.5))
      .sort((a, b) => cardWorth(b) - cardWorth(a) || CARDS[b].cost - CARDS[a].cost);
    if (!options.length) break;
    buy(state, options[0]);
    step(`compra ${CARDS[options[0]].name}`, [options[0]]);
  }
  finishPurchase(state);
  endTurn(state);
  return state;
}

export function playAutomaTurn(state, record) {
  if (state.mode !== 'automa' || state.current !== 1 || state.winner !== null) throw new Error('Non è il turno dell’automa.');
  return playAutoTurn(state, record);
}
