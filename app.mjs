import { GRID, TERRAINS, CARDS, EFFECTS, RESERVE, OBJECTIVES, terrainAt, coordOf, controller, reserveLeft, controlledCount, newGame, playSpecial, deploy, deployBudget, hasDeployBonus, buildOptions, buildAction, finishBuild, effectTargets, chooseTarget, skipEffect, toPurchase, buy, canBuy, finishPurchase, claimableObjectives, endTurn, objectiveById } from './engine.mjs';
import { playAutomaTurn } from './ai.mjs';
import { cardFace, frameOf, pieceSvg } from './card-face.mjs';

const storageKey = 'quattro-terre-prototipo-v8';
const $ = (selector) => document.querySelector(selector);
let state;
let hasSavedGame = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.version === 8 && saved.board?.length === 25) { state = saved; hasSavedGame = true; }
} catch { /* Mostriamo la scelta della modalità. */ }
if (!state) state = newGame();
let selected = new Set();
let toastTimer;
let botTimer;

const isBotTurn = () => state.mode === 'automa' && state.current === 1 && state.winner === null;
const player = () => state.players[state.current];
function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* La partita resta in questa scheda. */ } }
function notify(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.add('hidden'), 3800);
}
function act(fn) {
  try { fn(); selected.clear(); save(); render(); }
  catch (error) { notify(error.message || 'Mossa non valida.'); }
}

// ---------- Carte
function iconMarkup(key) {
  return Object.entries(CARDS[key].icons).flatMap(([terrain, amount]) => Array.from({ length: amount }, () =>
    `<span class="icon-badge t${terrain}" title="${TERRAINS[terrain].name}">${TERRAINS[terrain].icon}</span>`)).join('')
    || '<span class="special-tag">Speciale</span>';
}
function choiceIcons(key) {
  const keys = Object.keys(CARDS[key].icons).filter((k) => k !== 'J');
  return keys.length > 1 ? '<span class="or-tag">una delle due</span>' : '';
}
function cardMarkup(item, { selectable = true, chosen = false } = {}) {
  const active = chosen || selected.has(item.id);
  return `<button type="button" class="tcard f${frameOf(item.key)} ${active ? 'selected' : ''}" data-card-id="${item.id}" aria-pressed="${active}" ${selectable ? '' : 'disabled'}>${cardFace(item.key)}</button>`;
}
function mainTerrain(key) {
  const icons = Object.keys(CARDS[key].icons);
  if (!icons.length) return 'S';
  return icons.length > 1 ? 'M' : icons[0];
}
const selectedCards = () => player().hand.filter((item) => selected.has(item.id));
const selectedCoins = () => selectedCards().reduce((sum, item) => sum + CARDS[item.key].coins, 0);

// ---------- Plancia
// Pedine disegnate in SVG: omino (colono), casetta (villaggio), castello (città).
const hasPieceOf = (cell, p) => cell.city === p || cell.vil[p] > 0 || cell.col[p] > 0;
function piecesMarkup(cell, p) {
  if (!cell) return '';
  const side = p === 0 ? 'left' : 'right';
  if (cell.city === p) return `<span class="stack ${side} solo">${pieceSvg('city', p)}</span>`;
  if (!cell.vil[p] && !cell.col[p]) return '';
  const n = cell.col[p];
  const shared = hasPieceOf(cell, 1 - p);
  const max = shared || cell.vil[p] ? 2 : 3;
  const men = n > max ? `<span class="multi">${pieceSvg('col', p)}<b class="count ${p === 0 ? 'ochre' : 'indigo'}">${n}</b></span>` : Array.from({ length: n }, () => pieceSvg('col', p)).join('');
  return `<span class="stack ${side}">${cell.vil[p] ? pieceSvg('vil', p) : ''}${men}</span>`;
}
function deployPreview(index) {
  if (state.phase !== 'actions' || state.deployed || isBotTurn()) return false;
  const cell = state.board[index];
  if (!cell || cell.city !== null) return false;
  const ids = [...selected];
  if (!ids.length) return hasDeployBonus(state);
  try { const b = deployBudget(state, ids, index); return b.icons > 0 || b.freeVillage > 0; } catch { return false; }
}
function renderBoard() {
  const targets = state.phase === 'effect' && !isBotTurn() ? effectTargets(state) : [];
  $('#board').innerHTML = GRID.flatMap((row, r) => row.map((terrain, c) => {
    const index = r * 5 + c;
    const info = TERRAINS[terrain];
    const cell = state.board[index];
    const owner = controller(cell);
    const contested = cell && owner === null && (cell.col[0] + cell.vil[0]) > 0 && (cell.col[1] + cell.vil[1]) > 0;
    const classes = ['cell', info.className,
      deployPreview(index) ? 'can-place' : '',
      targets.includes(index) ? 'targetable' : '',
      state.build?.cell === index ? 'building' : '',
      state.winningLine?.includes(index) ? 'winning' : '',
      owner === 0 ? 'own-ochre' : owner === 1 ? 'own-indigo' : '', contested ? 'contested' : '',
      cell?.city !== null && cell ? 'closed' : ''].join(' ');
    const status = !cell ? '' : cell.city !== null ? `città di ${state.players[cell.city].name}` : owner === null ? (contested ? 'contesa' : 'libera') : `controllo di ${state.players[owner].name}`;
    return `<button type="button" class="${classes}" data-cell="${index}" aria-label="${coordOf(index)}, ${info.name}${terrain ? `, ${terrain} linee, ${status}` : ''}" ${terrain ? '' : 'disabled'}>
      <span class="terrain-num">${terrain || '≈'}</span><span class="terrain-name">${info.name}</span>
      <span class="pieces">${piecesMarkup(cell, 0)}${piecesMarkup(cell, 1)}</span>
    </button>`;
  })).join('');
}

// ---------- Turno
const PHASES = { actions: 'Fase 1 · Azioni', build: 'Fase 1 · Schieramento', effect: 'Fase 1 · Effetto', purchase: 'Fase 2 · Acquisti', end: 'Fase 3 · Fine turno', finished: 'Partita conclusa' };
function renderTurn() {
  const p = player();
  const won = state.winner !== null;
  const color = won ? (state.winner === -1 ? state.current : state.winner) : state.current;
  $('#turnPanel').className = `turn-panel ${color === 0 ? 'ochre' : 'indigo'}`;
  const title = !won ? `Turno di ${p.name}` : state.winner === -1 ? 'Pareggio' : `${state.players[state.winner].name} ha vinto!`;
  const coins = `${['purchase', 'end'].includes(state.phase) || state.coins ? `<span class="coin-pill" title="Monete del turno">◉ ${state.coins}</span>` : ''}<span class="coin-pill oro" title="Oro: si conserva">⬢ ${p.oro}</span>`;
  $('#turnPanel').innerHTML = `<div class="turn-player"><span class="player-dot ${color === 1 ? 'indigo' : ''}"></span>${title}</div><div class="turn-step">${coins}Round ${state.turn} · ${PHASES[state.phase]}</div>`;
  $('#deckInfo').textContent = `${p.deck.length} nel mazzo · ${p.discard.length} negli scarti${p.trashed.length ? ` · ${p.trashed.length} eliminate` : ''}`;
}
function renderHand() {
  if (isBotTurn()) { $('#hand').innerHTML = `<p class="action-hint">L’automa ha ${player().hand.length} carte in mano.</p>`; return; }
  const selectable = ['actions', 'purchase'].includes(state.phase);
  const hand = player().hand;
  $('#hand').innerHTML = hand.length ? hand.map((item) => cardMarkup(item, { selectable })).join('') : '<p class="action-hint">Nessuna carta in mano.</p>';
}
function bonusText(b) {
  const parts = [];
  if (b.jolly) parts.push(`+${b.jolly} Jolly`);
  if (b.village) parts.push(`${b.village} villaggio gratis`);
  if (b.city) parts.push('città premio');
  if (b.freeBuy) parts.push(`carta gratis ≤ ${b.freeBuy}`);
  if (b.trash) parts.push(`elimina ${b.trash}`);
  return parts.join(' · ');
}
function renderActions() {
  const bar = $('#actionBar'), summary = $('#selectionSummary'), extra = $('#effectChoices');
  extra.innerHTML = '';
  if (isBotTurn()) { summary.textContent = 'L’automa sta scegliendo la mossa.'; bar.innerHTML = '<span class="action-hint">Attendi il tuo turno…</span>'; return; }
  const sel = selectedCards();
  const bonus = bonusText(player().bonus);
  if (state.phase === 'actions') {
    const special = sel.length === 1 && CARDS[sel[0].key].type === 'Speciale' ? sel[0] : null;
    summary.innerHTML = (state.deployed
      ? 'Hai già schierato. Puoi ancora giocare carte Speciale, poi passa agli acquisti.'
      : sel.length ? 'Clicca una casella evidenziata per schierare, oppure gioca la Speciale selezionata.' : 'Seleziona carte con icone e clicca una casella, oppure gioca una Speciale.')
      + (bonus ? ` <strong class="bonus">Premi attivi: ${bonus}.</strong>` : '');
    bar.innerHTML = `${special ? `<button class="primary-button" type="button" data-action="play-special">Gioca ${CARDS[special.key].name}</button>` : ''}
      <button class="secondary-button" type="button" data-action="to-purchase">Passa agli acquisti</button>
      <span class="action-hint">Negli acquisti le carte rimaste in mano si spendono tutte.</span>
      <span class="action-hint">1 icona = 1 colono · 1 icona = 2 coloni → villaggio · 1 icona = villaggio + 3 coloni → città</span>`;
  } else if (state.phase === 'build') {
    const b = state.build;
    summary.innerHTML = `Schieramento in <strong>${coordOf(b.cell)}</strong>: <strong>${b.icons}</strong> ${b.icons === 1 ? 'icona' : 'icone'} da spendere${b.freeVillage ? ` · ${b.freeVillage} villaggio gratis` : ''}${b.freeCity ? ' · città premio' : ''}.`;
    bar.innerHTML = buildOptions(state).map((o) => `<button class="secondary-button build-button" type="button" data-build="${o.kind}" ${o.enabled ? '' : 'disabled'}>${o.label}<small>${o.cost}</small></button>`).join('')
      + '<button class="primary-button" type="button" data-action="finish-build">Termina schieramento</button>';
  } else if (state.phase === 'effect') {
    const e = state.effect;
    const left = e.n - e.done;
    const prompts = {
      RIMUOVI: `Scegli una casella con coloni avversari: rimuovi 1 colono (ancora ${left}).`,
      ASSEDIO: 'Scegli un villaggio avversario da assediare.',
      MUOVI: e.from === undefined ? `Scegli un tuo colono da spostare (ancora ${left}).` : 'Scegli la casella vicina dove hai già un tuo pezzo.',
      RINFORZA: `Scegli una casella dove hai già un pezzo: aggiungi 1 colono (ancora ${left}).`,
      ELIMINA: 'Scegli una carta della mano o degli scarti da eliminare dal gioco.',
      CARTOGRAFO: 'Scegli la carta da prendere in mano; le altre tornano in cima al mazzo.',
      RICAMBIO: 'Scegli una carta della mano da cambiare (scarti e peschi 1) oppure una carta del mercato da scartare.',
    };
    summary.innerHTML = `<strong>${e.name}</strong> (${e.source}). ${prompts[e.kind] || ''}`;
    bar.innerHTML = `<button class="secondary-button" type="button" data-action="skip-effect">${e.done ? 'Fine' : 'Salta effetto'}</button>`;
    if (['ELIMINA', 'CARTOGRAFO', 'RICAMBIO'].includes(e.kind)) {
      const p = player();
      const pool = e.kind === 'CARTOGRAFO' ? e.cards : e.kind === 'RICAMBIO' ? p.hand : [...p.hand, ...p.discard];
      const fromDiscard = new Set(p.discard.map((item) => item.id));
      const where = (item) => (e.kind === 'CARTOGRAFO' ? CARDS[item.key].type : fromDiscard.has(item.id) ? 'scarti' : 'mano');
      extra.innerHTML = `<div class="choice-row">${pool.map((item) => `<button type="button" class="choice-card" data-choice="${item.id}"><strong>${CARDS[item.key].name}</strong><span>${where(item)}</span></button>`).join('')}`
        + (e.kind === 'RICAMBIO' ? state.market.map((key, i) => `<button type="button" class="choice-card market-choice" data-choice="m${i}"><strong>${CARDS[key].name}</strong><span>mercato</span></button>`).join('') : '') + '</div>';
    }
  } else if (state.phase === 'purchase') {
    const free = player().bonus.freeBuy;
    summary.innerHTML = `Le carte rimaste in mano sono state spese: hai <strong>${state.coins}</strong> monete e <strong>${player().oro}</strong> oro${free ? ` · <strong class="bonus">carta gratis fino a costo ${free}</strong>` : ''}. Si usano prima le monete, poi l’oro. Le monete avanzate si perdono, l’oro resta. ${state.boughtThisTurn ? '' : 'Se non compri nulla prendi 1 oro.'}`;
    bar.innerHTML = `<button class="primary-button" type="button" data-action="finish-purchase">Concludi acquisti</button>`;
  } else if (state.phase === 'end') {
    const claim = claimableObjectives(state);
    summary.textContent = claim.length ? 'Puoi reclamare un obiettivo: il premio vale nel tuo prossimo turno.' : 'Turno completato.';
    const label = state.mode === 'automa' ? 'Passa il turno' : 'Termina e passa il dispositivo';
    bar.innerHTML = claim.map((id) => `<button class="primary-button" type="button" data-claim="${id}">Reclama «${objectiveById(id).name}» e passa</button>`).join('')
      + `<button class="${claim.length ? 'secondary-button' : 'primary-button'}" type="button" data-action="end-turn">${label}</button>`;
  } else {
    summary.textContent = state.endReason === 'line' ? `${state.players[state.winner].name} ha completato una fila di quattro.` : `Fine per ${state.endReason}: conta delle caselle controllate.`;
    bar.innerHTML = '<button class="primary-button" type="button" data-action="new-game">Gioca ancora</button>';
  }
}
function renderMarket() {
  const free = player().bonus.freeBuy;
  $('#market').innerHTML = state.market.map((key, i) => {
    const data = CARDS[key];
    const affordable = !isBotTurn() && (canBuy(state, key) || (state.phase === 'purchase' && state.coins + player().oro + selectedCoins() >= data.cost));
    return `<button type="button" class="tcard market f${frameOf(key)} ${affordable ? 'affordable' : ''}" data-market="${key}" data-slot="${i}" ${affordable ? '' : 'disabled'}>${cardFace(key, { costLabel: state.phase === 'purchase' && free >= data.cost ? 'gratis' : null })}</button>`;
  }).join('');
  $('#marketInfo').textContent = `${state.marketDeck.length} carte nel mazzo mercato`;
}
function renderScore() {
  $('#score').innerHTML = state.players.map((p, index) => `<div class="score-item"><span class="player-dot ${index ? 'indigo' : ''}"></span><div><div><strong>${controlledCount(state.board, index)}</strong> caselle · ${p.name}</div>
    <span>⬢ ${p.oro} oro · Riserva: ${reserveLeft(state.board, index, 'col')}/${RESERVE.col} coloni · ${reserveLeft(state.board, index, 'vil')}/${RESERVE.vil} villaggi · ${reserveLeft(state.board, index, 'city')}/${RESERVE.city} città</span>
    ${bonusText(p.next) ? `<span class="bonus">Prossimo turno: ${bonusText(p.next)}</span>` : ''}</div></div>`).join('');
  $('#objectives').innerHTML = state.objectives.open.map((id) => {
    const o = objectiveById(id);
    const ok = [0, 1].filter((p) => o.check(state, p)).map((p) => state.players[p].name);
    return `<li><strong>${o.name}</strong> <span class="diff">${'●'.repeat(o.difficulty)}</span><span>${o.text}</span><em>Premio: ${o.rewardText}</em>${ok.length ? `<span class="ready">Soddisfatto da ${ok.join(' e ')}</span>` : ''}</li>`;
  }).join('') + state.players.map((p) => (p.claimed.length ? `<li class="claimed">${p.name} ha reclamato: ${p.claimed.map((id) => objectiveById(id).name).join(', ')}</li>` : '')).join('');
  $('#log').innerHTML = state.log.slice(0, 8).map((entry) => `<li>${entry}</li>`).join('');
}
function render() { renderBoard(); renderTurn(); renderHand(); renderActions(); renderMarket(); renderScore(); }

// ---------- Flusso
function showHandoff() {
  if (state.mode !== 'hotseat' || state.winner !== null) return;
  $('#handoffTitle').textContent = `Tocca a ${player().name}`;
  $('#handoff').classList.remove('hidden');
}
function runAutoma() {
  clearTimeout(botTimer);
  render();
  botTimer = setTimeout(() => {
    if (!isBotTurn()) return;
    act(() => playAutomaTurn(state));
  }, 700);
}
function afterTurn() {
  if (state.winner !== null) return;
  if (isBotTurn()) runAutoma();
  else showHandoff();
}
function startGame(mode) {
  clearTimeout(botTimer);
  state = newGame(Math.random, mode);
  selected.clear();
  $('#setupModal').classList.add('hidden');
  $('#handoff').classList.add('hidden');
  save(); render();
  afterTurn();
}
function resetGame() {
  if (!confirm('Iniziare una nuova partita? Quella attuale sarà sostituita.')) return;
  clearTimeout(botTimer);
  $('#handoff').classList.add('hidden');
  $('#setupModal').classList.remove('hidden');
}

document.addEventListener('click', (event) => {
  if (!$('#setupModal').classList.contains('hidden') || isBotTurn()) return;
  const cardButton = event.target.closest('[data-card-id]');
  if (cardButton && !cardButton.disabled) {
    const id = Number(cardButton.dataset.cardId);
    selected.has(id) ? selected.delete(id) : selected.add(id);
    render();
    return;
  }
  const choice = event.target.closest('[data-choice]');
  if (choice) { const v = choice.dataset.choice; act(() => chooseTarget(state, v.startsWith('m') ? v : Number(v))); return; }
  const cell = event.target.closest('[data-cell]');
  if (cell) {
    const index = Number(cell.dataset.cell);
    if (state.phase === 'actions') act(() => deploy(state, [...selected], index));
    else if (state.phase === 'effect') act(() => chooseTarget(state, index));
    return;
  }
  const build = event.target.closest('[data-build]');
  if (build) { act(() => buildAction(state, build.dataset.build)); return; }
  const market = event.target.closest('[data-market]');
  if (market) {
    act(() => {
      buy(state, market.dataset.market);
    });
    return;
  }
  const claim = event.target.closest('[data-claim]');
  if (claim) { act(() => endTurn(state, Number(claim.dataset.claim))); afterTurn(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'play-special') act(() => playSpecial(state, selectedCards()[0].id));
  if (action === 'to-purchase') act(() => toPurchase(state));
  if (action === 'finish-build') act(() => finishBuild(state));
  if (action === 'skip-effect') act(() => skipEffect(state));
  if (action === 'finish-purchase') act(() => finishPurchase(state));
  if (action === 'end-turn') { act(() => endTurn(state)); afterTurn(); }
  if (action === 'new-game') resetGame();
});
$('#newButton').addEventListener('click', resetGame);
document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => startGame(button.dataset.mode)));
$('#rulesButton').addEventListener('click', () => $('#rulesModal').classList.remove('hidden'));
$('#closeRules').addEventListener('click', () => $('#rulesModal').classList.add('hidden'));
$('#rulesModal').addEventListener('click', (event) => { if (event.target.id === 'rulesModal') $('#rulesModal').classList.add('hidden'); });
$('#revealButton').addEventListener('click', () => $('#handoff').classList.add('hidden'));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') $('#rulesModal').classList.add('hidden'); });
$('#pieceLegend').innerHTML = `<span>${pieceSvg('col', 0)}colono</span><span>${pieceSvg('vil', 0)}villaggio</span><span>${pieceSvg('city', 0)}città</span>`;
render();
if (!hasSavedGame) $('#setupModal').classList.remove('hidden');
else afterTurn();
