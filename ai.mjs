import { LINES, CARDS, EFFECTS, parseEffect, terrainAt, controller, canBuild, applyBuild, deploy, deployBudget, hasDeployBonus, buildAction, finishBuild, playSpecial, effectTargets, chooseTarget, skipEffect, toPurchase, buy, canBuy, finishPurchase, claimableObjectives, endTurn, objectiveById } from './engine.mjs';

const LINE_OURS = [0, 1, 6, 40, 10000];
const LINE_THEIRS = [0, 1, 7, 70, 10000];
const cloneBoard = (board) => board.map((cell) => (cell ? { col: [...cell.col], vil: [...cell.vil], city: cell.city } : null));
const cloneState = (state) => JSON.parse(JSON.stringify(state));

function boardValue(board, me) {
  const ctrl = board.map(controller);
  let value = 0;
  for (const line of LINES) {
    const ours = line.filter((i) => ctrl[i] === me).length;
    const theirs = line.filter((i) => ctrl[i] === 1 - me).length;
    if (!theirs) value += LINE_OURS[ours];
    if (!ours) value -= LINE_THEIRS[theirs];
  }
  board.forEach((cell, i) => {
    if (!cell) return;
    const weight = 1 + terrainAt(i) * 0.25;
    for (const [p, sign] of [[me, 1], [1 - me, -1]]) {
      if (cell.city === p) value += sign * 6 * weight;
      else if (cell.vil[p] && ctrl[i] === p) value += sign * 1.8 * weight;
      value += sign * 0.25 * Math.min(cell.col[p], 3);
    }
  });
  return value;
}

// Miglior sequenza di costruzioni su una casella con un certo budget (ricerca esaustiva con memoria).
function bestBuild(board, index, me, icons, freeVillage, freeCity) {
  const memo = new Map();
  const search = (b, ic, fv, fc) => {
    const key = `${JSON.stringify(b[index])}|${ic}|${fv}|${fc}`;
    if (memo.has(key)) return memo.get(key);
    let best = { value: boardValue(b, me), steps: [] };
    const tries = [];
    if (ic > 0 && canBuild(b, index, me, 'col')) tries.push(['col', ic - 1, fv, fc]);
    if ((fv > 0 || ic > 0) && canBuild(b, index, me, 'vil')) tries.push(['vil', fv > 0 ? ic : ic - 1, fv > 0 ? fv - 1 : fv, fc]);
    if (ic > 0 && canBuild(b, index, me, 'city')) tries.push(['city', ic - 1, fv, fc]);
    if (fc > 0 && canBuild(b, index, me, 'cityPrize')) tries.push(['cityPrize', ic, fv, 0]);
    for (const [kind, nic, nfv, nfc] of tries) {
      const nb = cloneBoard(b);
      applyBuild(nb, index, me, kind);
      const sub = search(nb, nic, nfv, nfc);
      if (sub.value > best.value) best = { value: sub.value, steps: [kind, ...sub.steps] };
    }
    memo.set(key, best);
    return best;
  };
  return search(cloneBoard(board), icons, freeVillage, freeCity);
}

const cardWorth = (key) => {
  const card = CARDS[key];
  const icons = Object.entries(card.icons).reduce((m, [t, n]) => Math.max(m, n * (t === 'J' ? 2 : Number(t) * 0.5)), 0);
  return icons + card.coins * 0.8 + card.effects.reduce((s, code) => s + (EFFECTS[code]?.value || 0), 0);
};

function chooseDeploy(state) {
  const me = state.current;
  const hand = state.players[me].hand.filter((item) => CARDS[item.key].type === 'Icone');
  const baseline = boardValue(state.board, me);
  let best = null;
  for (let index = 0; index < 25; index += 1) {
    const cell = state.board[index];
    if (!cell || cell.city !== null) continue;
    const terrain = terrainAt(index);
    const usable = hand.filter((item) => CARDS[item.key].icons[terrain] || CARDS[item.key].icons.J);
    const masks = [];
    for (let mask = 0; mask < 2 ** usable.length; mask += 1) masks.push(usable.filter((_, i) => mask & (1 << i)));
    for (const cards of masks) {
      if (!cards.length && !hasDeployBonus(state)) continue;
      const budget = deployBudget(state, cards.map((item) => item.id), index);
      const plan = bestBuild(state.board, index, me, budget.icons, budget.freeVillage, budget.freeCity);
      if (!plan.steps.length) continue;
      const cost = cards.reduce((s, item) => s + CARDS[item.key].coins, 0) * 0.6 + cards.length * 0.15;
      const effects = cards.reduce((s, item) => s + CARDS[item.key].effects.length * 1.2, 0);
      const score = plan.value - baseline - cost + effects;
      if (!best || score > best.score) best = { score, index, ids: cards.map((item) => item.id), steps: plan.steps };
    }
  }
  return best && best.score > 0 ? best : null;
}

// Risolve l’effetto in corso scegliendo il bersaglio migliore.
function resolveEffect(state) {
  const e = state.effect;
  const player = state.players[state.current];
  const targets = effectTargets(state);
  if (e.kind === 'ELIMINA') {
    const all = [...player.hand, ...player.discard];
    if (all.length + player.deck.length + player.played.length <= 8) return skipEffect(state);
    const pick = all.filter((item) => targets.includes(item.id)).sort((a, b) => cardWorth(a.key) - cardWorth(b.key))[0];
    return chooseTarget(state, pick.id);
  }
  if (e.kind === 'RICAMBIO') {
    const worst = [...player.hand].sort((a, b) => cardWorth(a.key) - cardWorth(b.key))[0];
    if (worst && cardWorth(worst.key) < 2.5) return chooseTarget(state, worst.id);
    // A mano vuota (negli acquisti): scarta dal mercato la carta più cara che non può permettersi.
    const budget = state.coins + player.oro;
    const slot = state.market.map((key, i) => ({ key, i })).filter(({ key }) => CARDS[key].cost > budget).sort((a, b) => CARDS[b.key].cost - CARDS[a.key].cost)[0];
    if (state.phase === 'effect' && slot && !player.hand.length) return chooseTarget(state, `m${slot.i}`);
    return skipEffect(state);
  }
  if (e.kind === 'CARTOGRAFO') {
    const pick = [...e.cards].sort((a, b) => cardWorth(b.key) - cardWorth(a.key))[0];
    return chooseTarget(state, pick.id);
  }
  const baseline = boardValue(state.board, state.current);
  let best = { gain: 0, target: null };
  for (const target of targets) {
    const trial = cloneState(state);
    chooseTarget(trial, target);
    if (e.kind === 'MUOVI' && trial.phase === 'effect' && trial.effect?.from !== undefined) {
      for (const dest of effectTargets(trial)) {
        const t2 = cloneState(trial);
        chooseTarget(t2, dest);
        const g2 = boardValue(t2.board, state.current) - baseline + (t2.winner === state.current ? 1e6 : 0);
        if (g2 > best.gain) best = { gain: g2, target, dest };
      }
      continue;
    }
    const gain = boardValue(trial.board, state.current) - baseline + (trial.winner === state.current ? 1e6 : 0);
    if (gain > best.gain) best = { gain, target };
  }
  if (best.target === null) return skipEffect(state);
  chooseTarget(state, best.target);
  if (best.dest !== undefined && state.phase === 'effect') chooseTarget(state, best.dest);
  return state;
}
function settle(state) {
  let guard = 0;
  while (state.phase === 'effect' && state.winner === null && guard < 30) { resolveEffect(state); guard += 1; }
}

function wantsSpecial(state, key) {
  const kinds = CARDS[key].effects.map((code) => parseEffect(code).kind);
  const p = state.current;
  if (kinds.some((k) => ['PESCA', 'CARTOGRAFO', 'ORO', 'ELIMINA', 'SABOTA'].includes(k))) return true;
  if (kinds.includes('TRIBUTO')) return state.board.some((cell) => cell && (cell.vil[p] || cell.city === p));
  // Effetti sulla plancia: giocali solo se migliorano la posizione.
  const trial = cloneState(state);
  const card = trial.players[p].hand.find((item) => item.key === key);
  const before = boardValue(trial.board, p);
  playSpecial(trial, card.id);
  settle(trial);
  return trial.winner === p || boardValue(trial.board, p) > before + 0.5;
}

export function playAutoTurn(state) {
  const p = state.current;
  settle(state);
  // 1. Carte Speciale utili, prima dello schieramento.
  let played = true;
  while (played && state.phase === 'actions' && state.winner === null) {
    played = false;
    for (const item of [...state.players[p].hand]) {
      if (CARDS[item.key].type === 'Speciale' && wantsSpecial(state, item.key)) {
        playSpecial(state, item.id); settle(state); played = true; break;
      }
    }
  }
  if (state.winner !== null) return state;
  // 2. Schieramento.
  const choice = chooseDeploy(state);
  if (choice && state.phase === 'actions') {
    deploy(state, choice.ids, choice.index);
    for (const step of choice.steps) { if (state.phase !== 'build') break; buildAction(state, step); }
    if (state.winner !== null) return state;
    finishBuild(state);
    settle(state);
    if (state.winner !== null) return state;
  }
  // 3. Acquisti: la mano si spende da sola (monete ed effetti sotto), poi compra la carta più cara possibile, più volte.
  toPurchase(state);
  settle(state);
  if (state.winner !== null) return state;
  let bought = true;
  while (bought) {
    bought = false;
    const options = state.market.filter((key) => canBuy(state, key))
      .sort((a, b) => CARDS[b].cost - CARDS[a].cost || cardWorth(b) - cardWorth(a));
    if (options.length) { buy(state, options[0]); bought = true; }
  }
  finishPurchase(state);
  // 4. Obiettivo migliore.
  const claim = claimableObjectives(state).sort((a, b) => objectiveById(b).difficulty - objectiveById(a).difficulty)[0];
  endTurn(state, claim ?? null);
  return state;
}

export function playAutomaTurn(state) {
  if (state.mode !== 'automa' || state.current !== 1 || state.winner !== null) throw new Error('Non è il turno dell’automa.');
  return playAutoTurn(state);
}
