import { TERRAINS, CARDS, DISCS, REFRESH_COST, WIN_CODES, WIN_TEXT, WIN_LONG, terrainAt, isLake, coordOf, topOf, reserveLeft, controlledCount,
  placeCost, newGame, useBoard, playSpecial, canDeploy, secondPlacementOk, deploy, deployBudget, buildOptions, buildAction, finishBuild,
  effectTargets, chooseTarget, skipEffect, toPurchase, buy, canBuy, refreshMarket, finishPurchase, endTurn, pendingWin,
  canAttack, attack, attackBudget, attackTargets, swordsOf, isPermanent, isPlayable, tableWinCodes, ownedWinCodes, N, NEUTRAL, STARTER_DECKS, MARKET_KEYS, JUNK_KEY } from './engine.mjs';
import { playAutomaTurn } from './ai.mjs';
import { cardFace, frameOf, discSvg, pic } from './card-face.mjs';
import { gameRecord, summarize, toCSV, simulateGame, reasonLabel } from './stats.mjs';

const storageKey = 'quattro-terre-prototipo-r17';
const $ = (selector) => document.querySelector(selector);
let state;
let hasSavedGame = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.version === 25 && saved.grid && saved.board?.length === saved.grid.length) { state = useBoard(saved); hasSavedGame = true; }
} catch { /* Mostriamo la scelta della modalità. */ }
if (!state) state = newGame();
const selected = new Set();
let toastTimer;
let botTimer;
// Annulla: istantanee del turno in corso; si azzerano quando si pescano o si guardano carte, o cambia il turno.
const history = [];
let attackMode = false;
let botShow = null;

const isBotTurn = () => state.mode === 'automa' && state.current === 1 && state.winner === null;
const player = () => state.players[state.current];
// ---------- Online: stato condiviso nel database della pagina
const onlineKey = 'quattro-terre-online-table';
const online = { transport: null, peer: null, conn: null, db: null, user: null, uid: null, code: null, seat: null, seats: [null, null], rev: 0, ready: false, unsub: null, writing: false, again: false, names: {}, lobbyUnsub: null, tables: [] };
const isOnline = () => state.mode === 'online';
const isLocked = () => isBotTurn() || (isOnline() && (!online.ready || state.current !== online.seat));
const viewer = () => (isOnline() && online.seat !== null && online.seat >= 0 ? state.players[online.seat] : player());
const esc = (text) => String(text ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const nameOf = (seat) => (online.transport === 'p2p' ? (seat === online.seat ? 'tu' : 'avversario')
  : online.names[online.seats[seat]] || (online.seats[seat] ? 'giocatore' : 'posto libero'));
const who = (seat) => (isOnline() ? ` (${esc(nameOf(seat))})` : '');
function save() {
  if (isOnline()) return;
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* La partita resta in questa scheda. */ }
}
function notify(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.add('hidden'), 3800);
}
function act(fn) {
  if (isOnline() && isLocked() && state.winner === null) { notify('Non è il tuo turno.'); return; }
  const before = JSON.stringify(state);
  const { secret, current } = state;
  try {
    fn();
    if (state.secret === secret && state.current === current && state.winner === null) history.push(before);
    else history.length = 0;
    selected.clear(); attackMode = false; save(); render(); if (isOnline()) pushOnline();
  } catch (error) { notify(error.message || 'Mossa non valida.'); }
}
function undo() {
  if (!history.length || isLocked()) return;
  state = useBoard(JSON.parse(history.pop()));
  selected.clear(); attackMode = false;
  save(); render();
  if (isOnline()) pushOnline();
}
const resetHistory = () => { history.length = 0; };

// ---------- Carte
function cardMarkup(item, { selectable = true } = {}) {
  const active = selected.has(item.id);
  return `<button type="button" class="tcard f${frameOf(item.key)} ${active ? 'selected' : ''}" data-card-id="${item.id}" aria-pressed="${active}" ${selectable ? '' : 'aria-disabled="true"'}>${cardFace(item.key)}</button>`;
}
const selectedCards = () => player().hand.filter((item) => selected.has(item.id));
const selectedSwordIds = () => {
  const sel = selectedCards();
  return sel.every((c) => swordsOf(c.key) && !isPermanent(c.key)) ? sel.map((c) => c.id) : null;
};
const attackSwords = () => { const ids = selectedSwordIds(); if (!ids) return 0; try { return attackBudget(state, ids).swords; } catch { return 0; } };
const currentAttackTargets = () => (attackMode && !isLocked() ? attackTargets(state, attackSwords()) : []);

// ---------- Plancia
function stackMarkup(cell) {
  if (!cell.stack.length) return '';
  const shown = cell.stack.slice(-5);
  const hidden = cell.stack.length - shown.length;
  return `<span class="pile">${shown.map((p, i) => discSvg(p, i === shown.length - 1 ? 'top' : '')).join('')}</span>${cell.stack.length > 1 || hidden ? `<b class="pile-count">${cell.stack.length}</b>` : ''}`;
}
function deployPreview(index) {
  if (attackMode || isLocked() || !canDeploy(state) || !selected.size) return false;
  if (!secondPlacementOk(state, index)) return false;
  try { return deployBudget(state, [...selected], index).icons >= placeCost(state.board, index); } catch { return false; }
}
function renderBoard() {
  const cardEffect = ['ELIMINA', 'SCRUTA', 'SCARTA', 'SMONTA'].includes(state.effect?.kind);
  const targets = state.phase === 'effect' && !isLocked() && !cardEffect ? effectTargets(state) : [];
  const attackable = currentAttackTargets();
  const pickedFrom = state.effect?.from;
  $('#board').classList.toggle('attack-mode', attackMode);
  if ($('#board').dataset.n !== String(N)) {
    $('#board').dataset.n = String(N);
    $('#board').style.gridTemplateColumns = `repeat(${N},minmax(0,1fr))`;
    $('#colLabels').style.gridTemplateColumns = `repeat(${N},1fr)`;
    $('#rowLabels').style.gridTemplateRows = `repeat(${N},1fr)`;
    $('#colLabels').innerHTML = 'ABCDE'.slice(0, N).split('').map((l) => `<span>${l}</span>`).join('');
    $('#rowLabels').innerHTML = Array.from({ length: N }, (_, i) => `<span>${i + 1}</span>`).join('');
    $('#boardTitle').textContent = N === 4 ? 'Quattro per quattro' : 'Cinque per cinque';
    $('.board-wrap').classList.toggle('small-board', N === 4);
  }
  $('#board').innerHTML = state.grid.map((terrain, index) => {
    const info = TERRAINS[terrain];
    const cell = state.board[index];
    const owner = topOf(cell);
    const classes = ['cell', info.className,
      deployPreview(index) ? 'can-place' : '',
      targets.includes(index) ? 'targetable' : '',
      attackable.includes(index) ? 'attackable' : '',
      pickedFrom === index ? 'building' : '',
      state.build?.cell === index ? 'building' : '',
      state.winningLine?.includes(index) ? 'winning' : '',
      owner === 0 ? 'own-ochre' : owner === 1 ? 'own-indigo' : ''].join(' ');
    const status = owner === null ? 'libero' : owner === NEUTRAL ? `Borgo libero, pila di ${cell.stack.length}` : `controllo di ${state.players[owner].name}, pila di ${cell.stack.length}`;
    return `<button type="button" class="${classes}" data-cell="${index}" aria-label="${coordOf(index)}, ${info.name}, ${status}">
      ${terrain ? '' : '<span class="terrain-num">≈</span>'}<span class="terrain-name">${info.name}</span>
      ${terrain ? '' : '<span class="lake-jolly" title="Sul lago si piazza con le icone Lago, più eventuali Jolly">icone Lago</span>'}
      <span class="pieces">${stackMarkup(cell)}</span>
    </button>`;
  }).join('');
}

// ---------- Turno
const PHASES = { actions: 'Fase 1 · Speciali e piazzamento', build: 'Fase 1 · Piazzamento', effect: 'Fase 1 · Effetto', purchase: 'Fase 2 · Acquisti', end: 'Fase 3 · Fine turno', finished: 'Partita conclusa' };
function renderTurn() {
  const p = player();
  const won = state.winner !== null;
  const color = won ? state.winner : state.current;
  $('#turnPanel').className = `turn-panel ${color === 0 ? 'ochre' : 'indigo'}`;
  const title = !won ? `Turno di ${p.name}${who(state.current)}` : `${state.players[state.winner].name}${who(state.winner)} ha vinto!`;
  const swords = state.t.permSwords && !won ? `<span class="sword-pill" title="Spade dei permanenti in questo turno">⚔ ${state.t.permSwords}</span>` : '';
  const coins = `${swords}${['purchase', 'end'].includes(state.phase) || state.coins ? `<span class="coin-pill" title="Monete del turno">${pic('MONETA')} ${state.coins}</span>` : ''}<span class="coin-pill oro" title="Oro: si conserva">${pic('ORO')} ${p.oro}</span>`;
  $('#turnPanel').innerHTML = `<div class="turn-player"><span class="player-dot ${color === 1 ? 'indigo' : ''}"></span>${title}</div><div class="turn-step">${coins}Round ${state.turn} · ${PHASES[state.phase]}</div>`;
  const v = viewer();
  $('#deckInfo').textContent = `${isOnline() ? `Tu sei ${v.name} · ` : ''}${sameStarters() ? 'mazzo iniziale' : `mazzo iniziale ${v.deckSide + 1}`}`;
}
function renderHand() {
  if (isOnline()) {
    const hand = viewer().hand;
    const selectable = !isLocked() && state.phase === 'actions';
    $('#hand').innerHTML = hand.length ? hand.map((item) => cardMarkup(item, { selectable })).join('') : '<p class="action-hint">Nessuna carta in mano.</p>';
    return;
  }
  if (isBotTurn()) {
    $('#hand').innerHTML = botShow
      ? `<div class="bot-play"><span class="bot-label">L’automa ${esc(botShow.label)}</span><span class="bot-cards">${botShow.keys.map((key) => `<span class="tcard f${frameOf(key)}" data-zoom-key="${key}">${cardFace(key)}</span>`).join('')}</span></div>`
      : '<p class="action-hint">L’automa sta pensando…</p>';
    return;
  }
  const selectable = state.phase === 'actions';
  const hand = player().hand;
  $('#hand').innerHTML = hand.length ? hand.map((item) => cardMarkup(item, { selectable })).join('') : '<p class="action-hint">Nessuna carta in mano.</p>';
}
function turnFlags() {
  const t = state.t;
  const parts = [];
  const conv = [1, 2, 3, 4].filter((k) => t.conv[k]).map((k) => `${t.conv[k]} ${TERRAINS[k].name} come Jolly`);
  if (conv.length) parts.push(conv.join(', '));
  if (t.placeLimit > 1) parts.push(`doppio piazzamento (${t.placements.length}/2)`);
  if (t.noPlace) parts.push('niente piazzamento in questo turno');
  if (t.winMods.length) parts.push(`vittoria anche con: ${t.winMods.map((c) => WIN_TEXT[c].toLowerCase()).join('; ')}`);
  if (t.jolly) parts.push(`${t.jolly} Jolly da aggiungere a un piazzamento`);
  if (t.skipWin) parts.push('non puoi vincere a fine turno');
  return parts.length ? ` <strong class="bonus">${parts.join(' · ')}.</strong>` : '';
}
function renderActions() {
  const bar = $('#actionBar'), summary = $('#selectionSummary'), extra = $('#effectChoices');
  extra.innerHTML = '';
  if (state.phase === 'finished') {
    summary.textContent = `${state.players[state.winner].name}${isOnline() ? ` (${nameOf(state.winner)})` : ''} vince: ${state.endReason}.`;
    bar.innerHTML = '<button class="primary-button" type="button" data-action="new-game">Gioca ancora</button>';
    return;
  }
  if (isOnline() && !online.ready) {
    summary.innerHTML = online.transport === 'p2p'
      ? (online.seat === 0 ? `Tavolo <strong class="table-code">${esc(online.code)}</strong> aperto: manda il codice all’avversario. Lui apre l’app, sceglie «Online con codice» e lo scrive. Tieni aperta questa pagina.` : `Collegamento al tavolo <strong class="table-code">${esc(online.code)}</strong>…`)
      : `Tavolo <strong class="table-code">${esc(online.code)}</strong>: in attesa del secondo giocatore. Condividi questa pagina e il codice.`;
    bar.innerHTML = '';
    return;
  }
  if (isOnline() && isLocked()) {
    summary.innerHTML = `Turno di ${state.players[state.current].name}${who(state.current)}: le sue mosse compaiono qui in tempo reale.`;
    bar.innerHTML = `<span class="action-hint">Tavolo ${esc(online.code)} · tu sei ${viewer().name}</span>`;
    return;
  }
  if (isBotTurn()) { summary.textContent = 'Turno dell’automa: le sue giocate compaiono qui sopra, una alla volta.'; bar.innerHTML = '<span class="action-hint">Attendi il tuo turno…</span>'; return; }
  const sel = selectedCards();
  if (state.phase === 'actions') {
    const special = sel.length === 1 && isPlayable(sel[0].key) ? sel[0] : null;
    const swordIds = selectedSwordIds();
    const swords = attackSwords();
    const canPlace = canDeploy(state);
    let hint;
    if (attackMode) hint = swords ? `Attacco con <strong>${swords}</strong> ${swords === 1 ? 'spada' : 'spade'}: clicca un disco avversario in cima a una pila alta al massimo ${swords}, oppure un suo Permanente con al massimo ${swords} ${swords === 1 ? 'scudo' : 'scudi'}.` : 'Seleziona le carte con le spade.';
    else if (special) hint = isPermanent(special.key) ? 'Metti a tavola il Permanente selezionato: il suo effetto vale subito e a ogni tuo turno.' : 'Gioca la Speciale selezionata, oppure deselezionala e scegli carte icona o spade.';
    else if (sel.length && swordIds && !canPlace) hint = 'Premi «Attacca» per usare queste spade.';
    else if (sel.length) hint = `Clicca un territorio evidenziato per piazzare con queste carte${swordIds ? ', oppure premi «Attacca» per usarle come spade' : ''}.`;
    else if (!canPlace) hint = state.t.noPlace ? 'In questo turno non puoi piazzare. Puoi ancora giocare Speciali, poi passa agli acquisti.' : 'Hai piazzato. Puoi ancora giocare Speciali, poi passa agli acquisti.';
    else hint = 'Seleziona carte icona e clicca un territorio, oppure seleziona una Speciale da giocare.';
    summary.innerHTML = hint + turnFlags();
    const attackButton = canAttack(state) && !attackMode && swords
      ? `<button class="secondary-button" type="button" data-action="attack-mode">⚔ Attacca<small>${swords} ${swords === 1 ? 'spada' : 'spade'}</small></button>` : '';
    bar.innerHTML = attackMode
      ? '<button class="secondary-button" type="button" data-action="cancel-attack">Annulla l’attacco</button>'
      : `${special ? `<button class="primary-button" type="button" data-action="play-special">${isPermanent(special.key) ? 'Metti a tavola' : 'Gioca'} ${CARDS[special.key].name}</button>` : ''}${attackButton}
      <button class="secondary-button" type="button" data-action="to-purchase">Passa agli acquisti</button>
      <span class="action-hint">Disco = tante icone quanti dischi nella pila dopo averlo messo (1°: 1, 2°: 2…). Lago: serve il Pescatore, a cui puoi aggiungere Jolly.</span>`;
  } else if (state.phase === 'build') {
    const b = state.build;
    summary.innerHTML = `Territorio <strong>${coordOf(b.cell)}</strong> (${TERRAINS[terrainAt(b.cell)].name}): <strong>${b.icons}</strong> ${b.icons === 1 ? 'icona' : 'icone'} da spendere.`;
    bar.innerHTML = buildOptions(state).map((o) => `<button class="secondary-button build-button" type="button" data-build="${o.kind}" ${o.enabled ? '' : 'disabled'}>${o.label}<small>${o.cost}</small></button>`).join('')
      + '<button class="primary-button" type="button" data-action="finish-build">Termina piazzamento</button>';
  } else if (state.phase === 'effect') {
    const e = state.effect;
    const prompts = {
      LAGO: 'Scegli un lago libero dove mettere il tuo disco.',
      RINFORZA: `Scegli un territorio che controlli: ci metti ${e.n === 1 ? '1 disco' : `${e.n} dischi`} in cima.`,
      SPOSTA_OPP: e.from === undefined ? 'Scegli una pila con un disco avversario in cima.' : 'Scegli il territorio vicino dove spostarlo (anche sopra altri dischi, o su un lago).',
      SCAMBIA: 'Scegli una pila di almeno 2 dischi: il disco in cima scende in seconda posizione.',
      RIBALTA: 'Scegli una pila di almeno 2 dischi da ribaltare.',
      ABBATTI: 'Scegli un territorio: rimuovi il disco in cima alla pila.',
      BORGO: 'Scegli un territorio vuoto (non un lago): ci metti un Borgo.',
      ABBATTI_SOLO: 'Scegli un territorio con un solo disco: lo rimuovi.',
      BORGO_ANY: 'Scegli un territorio (non un lago): ci metti un Borgo, anche sopra un disco.',
      BORGO_TOP: 'Scegli un territorio dell’avversario: metti un Borgo sopra il suo disco.',
      SPOSTA: e.from === undefined ? 'Scegli una pila con un tuo disco in cima.' : 'Scegli un territorio adiacente senza dischi, anche un lago.',
      ELIMINA: `Scegli una carta della mano o degli scarti da togliere dal gioco (ancora ${e.n - e.done}).`,
      SCARTA: `Scegli una carta da scartare: dalla mano (ne peschi un’altra) o dal mercato (si riempie). Ancora ${e.n - e.done}.`,
      SMONTA: 'Scegli un permanente dell’avversario: va nei suoi scarti.',
      SCRUTA: 'Scegli la carta da prendere in mano; le altre tornano in cima al mazzo.',
    };
    summary.innerHTML = `<strong>${e.name}</strong> (${e.source}). ${prompts[e.kind] || ''}`;
    bar.innerHTML = `<button class="secondary-button" type="button" data-action="skip-effect">${e.done ? 'Fine' : 'Salta effetto'}</button>`;
    if (e.kind === 'SCARTA') {
      const p = player();
      const slot = (id, key, where) => `<span class="choice-slot"><button type="button" class="tcard choice-mini f${frameOf(key)}" data-choice="${id}" data-zoom-key="${key}" title="${esc(CARDS[key].name)}">${cardFace(key)}</button><span class="choice-where">${where}</span></span>`;
      extra.innerHTML = `<div class="choice-row">${p.hand.map((item) => slot(item.id, item.key, 'mano')).join('')}${state.market.map((key, i) => slot(-(i + 1), key, 'mercato')).join('')}</div>`;
    } else if (e.kind === 'SMONTA') {
      extra.innerHTML = `<div class="choice-row">${state.players[1 - state.current].table.map((item) => `<span class="choice-slot"><button type="button" class="tcard choice-mini f${frameOf(item.key)}" data-choice="${item.id}" data-zoom-key="${item.key}" title="${esc(CARDS[item.key].name)}">${cardFace(item.key)}</button><span class="choice-where">a tavola</span></span>`).join('')}</div>`;
    } else if (['ELIMINA', 'SCRUTA'].includes(e.kind)) {
      const p = player();
      const pool = e.kind === 'SCRUTA' ? e.cards : [...p.hand, ...p.discard];
      const fromDiscard = new Set(p.discard.map((item) => item.id));
      const where = (item) => (e.kind === 'SCRUTA' ? CARDS[item.key].type : fromDiscard.has(item.id) ? 'scarti' : 'mano');
      extra.innerHTML = `<div class="choice-row">${pool.map((item) => `<span class="choice-slot"><button type="button" class="tcard choice-mini f${frameOf(item.key)}" data-choice="${item.id}" data-zoom-key="${item.key}" title="${esc(CARDS[item.key].name)}">${cardFace(item.key)}</button><span class="choice-where">${where(item)}</span></span>`).join('')}</div>`;
    }
  } else if (state.phase === 'purchase') {
    summary.innerHTML = `Le carte rimaste in mano sono state spese: hai <strong>${state.coins}</strong> monete e <strong>${player().oro}</strong> oro. Compra quante carte vuoi: si usano prima le monete, poi l’oro. Le carte comprate vanno negli scarti. ${state.boughtThisTurn ? '' : 'Se non compri nulla prendi 1 oro.'}`;
    bar.innerHTML = `<button class="secondary-button" type="button" data-action="refresh-market" ${state.coins + player().oro >= REFRESH_COST ? '' : 'disabled'}>Rinnova il mercato<small>${REFRESH_COST} oro</small></button>
      <button class="primary-button" type="button" data-action="finish-purchase">Concludi acquisti</button>`;
  } else if (state.phase === 'end') {
    const win = pendingWin(state);
    summary.innerHTML = win ? `<strong class="bonus">Vittoria a fine turno: ${win.reason}!</strong>` : `Turno completato. Peschi ${player().handSize} carte.${state.t.skipWin ? ' Doppio piazzamento in terreni diversi: niente vittoria per te in questo turno.' : ''}`;
    const label = win ? 'Termina il turno e vinci' : state.mode === 'automa' ? 'Passa il turno' : 'Termina e passa il dispositivo';
    bar.innerHTML = `<button class="primary-button" type="button" data-action="end-turn">${label}</button>`;
  } else {
    summary.textContent = `${state.players[state.winner].name} vince: ${state.endReason}.`;
    bar.innerHTML = '<button class="primary-button" type="button" data-action="new-game">Gioca ancora</button>';
  }
}
function renderMarket() {
  $('#market').innerHTML = [...state.market].sort((a, b) => CARDS[a].cost - CARDS[b].cost).map((key, i) => {
    const affordable = !isLocked() && canBuy(state, key);
    return `<button type="button" class="tcard market f${frameOf(key)} ${affordable ? 'affordable' : ''}" data-market="${key}" data-slot="${i}" ${affordable ? '' : 'aria-disabled="true"'}>${cardFace(key)}</button>`;
  }).join('');
  $('#marketInfo').textContent = `${state.marketDeck.length} carte nel mazzo mercato · ${state.marketDiscard.length} scartate`;
}
const SHIELD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/></svg>';
// ---------- A tavola: i permanenti di ogni giocatore, sotto la plancia
function permSummary(p) {
  const swords = p.table.reduce((s, c) => s + (CARDS[c.key].swords || 0), 0);
  const parts = [];
  if (swords) parts.push(`⚔ ${swords} ${swords === 1 ? 'spada' : 'spade'} a turno`);
  const draw = p.table.filter((c) => CARDS[c.key].effects.some((e) => e.startsWith('PESCA'))).length;
  if (draw) parts.push(`+${draw} ${draw === 1 ? 'carta' : 'carte'} a turno`);
  const oro = p.table.filter((c) => CARDS[c.key].effects.some((e) => e.startsWith('ORO'))).length;
  if (oro) parts.push(`+${oro} oro a turno`);
  if (p.table.some((c) => CARDS[c.key].effects.some((e) => e.startsWith('ELIMINA')))) parts.push('elimina 1 carta a turno');
  const wins = tableWinCodes(p).map((c) => WIN_TEXT[c].toLowerCase());
  if (wins.length) parts.push(`vince anche con: ${wins.join(', ')}`);
  return parts.join(' · ');
}
function renderTables(attackable) {
  $('#tables').innerHTML = state.players.map((p, index) => {
    const cards = p.table.map((c) => {
      const t = `p${c.id}`;
      const hit = attackable.includes(t);
      return `<span class="tcard mini-perm f${frameOf(c.key)} ${hit ? 'targetable' : ''}" data-zoom-key="${c.key}" ${hit ? `data-perm-target="${t}" role="button" tabindex="0" title="Abbatti ${esc(CARDS[c.key].name)}"` : ''}>${cardFace(c.key)}</span>`;
    }).join('');
    return `<div class="table-side ${index ? 'indigo' : 'ochre'}"><div class="table-head"><span class="player-dot ${index ? 'indigo' : ''}"></span><strong>${p.name}${who(index)}</strong><span class="table-sum">${p.table.length ? permSummary(p) : 'nessun permanente'}</span></div>${cards ? `<div class="table-cards">${cards}</div>` : ''}</div>`;
  }).join('');
}
const AID_CODES = WIN_CODES.filter((code) => Object.values(CARDS).some((c) => c.supply && c.effects.includes(code)));
function renderScore() {
  const attackable = currentAttackTargets();
  $('#score').innerHTML = state.players.map((p, index) => `<div class="score-item"><span class="player-dot ${index ? 'indigo' : ''}"></span><div><div><strong>${controlledCount(state.board, index)}</strong> territori · ${p.name}${who(index)}${sameStarters() ? '' : ` <span class="deck-tag">mazzo ${p.deckSide + 1}</span>`}</div>
    <span>${discSvg(index, 'mini')} ${reserveLeft(state.board, index)}/${DISCS} dischi in riserva · ${pic('ORO')} ${p.oro} oro</span>
    ${p.table.length ? `<span>${p.table.length} ${p.table.length === 1 ? 'permanente' : 'permanenti'} a tavola</span>` : ''}</div></div>`).join('');
  renderTables(attackable);
  $('#aid').innerHTML = AID_CODES.map((code) => {
    const owners = state.players.map((p, i) => (ownedWinCodes(p).includes(code) ? i : null)).filter((i) => i !== null);
    const card = Object.values(CARDS).find((c) => c.supply && c.effects.includes(code));
    return `<li><span class="aid-slots">${[0, 1].map((i) => `<span class="aid-slot">${owners.includes(i) ? discSvg(i, 'mini') : ''}</span>`).join('')}</span><span><strong>${esc(card.name)} · ${WIN_TEXT[code]}</strong><em>${WIN_LONG[code]}</em></span></li>`;
  }).join('') + '<li class="aid-note">Il disco indica chi ha comprato la carta. Vale da quando la gioca dalla mano: resta a tavola e conta a fine di ogni suo turno.</li>';
  $('#log').innerHTML = state.log.slice(0, 10).map((entry) => `<li>${entry}</li>`).join('');
}
function render() {
  $('#cardZoom')?.classList.add('hidden');
  const u = $('#undoButton');
  if (u) u.disabled = !history.length || isLocked() || state.winner !== null;
  renderBoard(); renderTurn(); renderResources(); renderHand(); renderActions(); renderMarket(); renderScore();
  recordIfFinished();
}
// ---------- Risorse: mazzo, scarti, oro di entrambi i giocatori
function renderResources() {
  const me = isOnline() && online.seat >= 0 ? online.seat : (state.mode === 'automa' ? 0 : state.current);
  $('#resources').innerHTML = [me, 1 - me].map((seat) => {
    const p = state.players[seat];
    const label = seat === me ? (state.mode === 'hotseat' ? `${esc(p.name)} (di turno)` : `Tu · ${esc(p.name)}`) : esc(p.name);
    return `<div class="res-row ${seat === 1 ? 'indigo' : 'ochre'} ${seat === me ? 'mine' : ''}">
      <span class="res-who"><span class="player-dot ${seat === 1 ? 'indigo' : ''}"></span>${label}</span>
      <span class="res-tile" title="Carte nel mazzo"><b>${p.deck.length}</b><small>mazzo</small></span>
      <button type="button" class="res-tile res-btn" data-pile="${seat}" title="Guarda gli scarti"><b>${p.discard.length}</b><small>scarti</small></button>
      <span class="res-tile" title="Carte in mano"><b>${p.hand.length}</b><small>mano</small></span>
      <span class="res-tile oro" title="Oro: si conserva tra i turni"><b>${p.oro}</b><small>oro</small></span>
      <span class="res-tile" title="Dischi ancora in riserva"><b>${reserveLeft(state.board, seat)}</b><small>dischi</small></span>
      ${p.trashed.length ? `<span class="res-tile dim" title="Carte eliminate dal mazzo"><b>${p.trashed.length}</b><small>eliminate</small></span>` : ''}
    </div>`;
  }).join('');
}
$('#resources').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-pile]');
  if (!btn) return;
  const p = state.players[Number(btn.dataset.pile)];
  $('#pileTitle').textContent = `Scarti di ${p.name}`;
  $('#pileNote').textContent = p.discard.length ? `${p.discard.length} carte. Torneranno nel mazzo quando sarà finito.` : 'Nessuna carta negli scarti.';
  $('#pileList').innerHTML = p.discard.map((c) => `<div class="list-card"><div class="tcard list f${frameOf(c.key)}" data-zoom-key="${c.key}">${cardFace(c.key)}</div></div>`).join('');
  $('#pileModal').classList.remove('hidden');
});
// ---------- Statistiche delle partite giocate (non le simulazioni)
const statsKey = 'quattro-terre-statistiche';
function loadStats() { try { return JSON.parse(localStorage.getItem(statsKey)) || []; } catch { return []; } }
function recordIfFinished() {
  if (state.winner === null || state.statsRecorded) return;
  // Online la registra solo chi ospita o ha creato il tavolo, così non si conta due volte.
  if (isOnline() && online.seat !== 0) return;
  state.statsRecorded = true;
  try { localStorage.setItem(statsKey, JSON.stringify([...loadStats(), gameRecord(state)])); } catch { /* niente statistiche */ }
  save();
}
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '—');
const fmt = (x) => x.toLocaleString('it-IT', { maximumFractionDigits: 1 });
function summaryHTML(records, { title = '', withGames = false, withHuman = false } = {}) {
  const s = summarize(records);
  if (!s.n) return `<p class="stats-empty">${title ? `<strong>${title}</strong> · ` : ''}Nessuna partita.</p>`;
  const reasons = Object.entries(s.reasons).sort((a, b) => b[1] - a[1]);
  const kpi = (big, small) => `<div class="kpi"><b>${big}</b><small>${small}</small></div>`;
  return `<section class="stats-block">${title ? `<h3>${title}</h3>` : ''}
    <div class="kpis">${kpi(s.n, s.n === 1 ? 'partita' : 'partite')}${kpi(fmt(s.avgRounds), `round in media (${s.minRounds}–${s.maxRounds})`)}${kpi(pct(s.firstWins, s.n), `vince il primo (${s.firstWins})`)}${kpi(pct(s.n - s.firstWins, s.n), `vince il secondo (${s.n - s.firstWins})`)}${s.shuffleGames ? kpi(fmt(s.avgShuffles), 'rimescolamenti del mazzo a testa') : ''}${withHuman && s.automaGames ? kpi(pct(s.humanWins, s.automaGames), `vittorie contro l’automa (${s.humanWins}/${s.automaGames})`) : ''}</div>
    <h4>Rimescolamenti del mazzo</h4>${s.shuffleGames ? `<table class="stats-table shuffle-table"><thead><tr><th></th><th class="num">Primo giocatore</th><th class="num">Secondo giocatore</th><th class="num">Chi vince</th><th class="num">Chi perde</th><th class="num">Massimo</th></tr></thead><tbody><tr><td>Media a partita</td><td class="num">${fmt(s.avgShufflesFirst)}</td><td class="num">${fmt(s.avgShufflesSecond)}</td><td class="num">${fmt(s.avgShufflesWinner)}</td><td class="num">${fmt(s.avgShufflesLoser)}</td><td class="num">${s.maxShuffles}</td></tr></tbody></table>${s.shuffleGames < s.n ? `<p class="stats-empty">Calcolato su ${s.shuffleGames} ${s.shuffleGames === 1 ? "partita" : "partite"} su ${s.n}: quelle registrate prima della v0.23 non hanno il dato.</p>` : ''}` : '<p class="stats-empty">Nessuna partita con il dato: si registra dalle partite giocate con la v0.23 in poi.</p>'}
    <div class="stats-cols">
      <div><h4>Modi di vittoria</h4><table class="stats-table"><tbody>${reasons.map(([r, k]) => `<tr><td>${esc(r)}</td><td class="num">${k}</td><td class="num">${pct(k, s.n)}</td></tr>`).join('')}</tbody></table></div>
      <div><h4>Carte acquistate</h4><table class="stats-table"><thead><tr><th>Carta</th><th class="num">Acquisti</th><th class="num">dal primo</th><th class="num">dal secondo</th><th class="num" title="Quota di acquisti fatti da chi poi ha vinto">da chi vince</th><th class="num">Round medio</th></tr></thead><tbody>${
        s.cards.map((c) => `<tr><td>${esc(c.name)}</td><td class="num">${c.bought}</td><td class="num">${c.byFirst}</td><td class="num">${c.bought - c.byFirst}</td><td class="num">${pct(c.byWinner, c.bought)}</td><td class="num">${fmt(c.avgTurn)}</td></tr>`).join('') || '<tr><td colspan="6">Nessun acquisto.</td></tr>'
      }</tbody></table></div>
    </div>
    ${withGames ? `<h4>Ultime partite</h4><table class="stats-table games"><thead><tr><th>Data</th><th>Modalità</th><th>Plancia</th><th class="num">Borghi</th><th class="num">Round</th><th class="num" title="Rimescolamenti del mazzo: primo / secondo giocatore">Rimescol.</th><th>Vince</th><th>Modo</th><th class="num">Acquisti</th></tr></thead><tbody>${
      [...records].reverse().slice(0, 30).map((r) => `<tr><td>${new Date(r.date).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}</td><td>${{ hotseat: 'stesso dispositivo', automa: `contro automa (${r.automa})`, online: 'online' }[r.mode] || r.mode}</td><td>${r.size}×${r.size}</td><td class="num">${r.borghi ?? 0}</td><td class="num">${r.rounds}</td><td class="num">${r.shufflesFirst ?? '–'} / ${r.shufflesSecond ?? '–'}</td><td>${r.winnerFirst ? 'primo' : 'secondo'} · ${esc(r.winnerName)}</td><td>${esc(reasonLabel(r.reason))}</td><td class="num">${r.purchases.length}</td></tr>`).join('')
    }</tbody></table>` : ''}
  </section>`;
}
function filteredStats() {
  const kind = document.querySelector('input[name="statsKind"]:checked').value;
  const size = Number(document.querySelector('input[name="statsSize"]:checked').value);
  return loadStats().filter((r) => (kind === 'all' || (kind === 'automa' ? r.mode === 'automa' : r.mode !== 'automa')) && (!size || r.size === size));
}
function renderStats() { $('#statsBody').innerHTML = summaryHTML(filteredStats(), { withGames: true, withHuman: true }); $('#statsClear').textContent = 'Cancella tutto'; delete $('#statsClear').dataset.armed; }
$('#statsButton').addEventListener('click', () => { renderStats(); $('#statsModal').classList.remove('hidden'); });
document.querySelectorAll('input[name="statsKind"], input[name="statsSize"]').forEach((i) => i.addEventListener('change', renderStats));
$('#statsExport').addEventListener('click', () => {
  const records = filteredStats();
  if (!records.length) { notify('Nessuna partita da esportare.'); return; }
  const url = URL.createObjectURL(new Blob([toCSV(records)], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `quattro-terre-statistiche-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
});
$('#statsClear').addEventListener('click', () => {
  const b = $('#statsClear');
  if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Conferma: cancella tutte le statistiche'; return; }
  try { localStorage.removeItem(statsKey); } catch { /* niente */ }
  renderStats();
  notify('Statistiche cancellate.');
});
// ---------- Simulazione automa contro automa, a blocchi per non bloccare la pagina
let simRun = null;
$('#simButton').addEventListener('click', () => $('#simModal').classList.remove('hidden'));
$('#simRun').addEventListener('click', () => {
  const total = Math.max(1, Math.min(5000, Math.round(Number($('#simCount').value) || 100)));
  const choice = document.querySelector('input[name="simSize"]:checked').value;
  const sizes = choice === 'both' ? [5, 4] : [Number(choice)];
  const borghi = pickedBorghi('simBorghi');
  const jobs = sizes.flatMap((size) => Array(total).fill(size));
  const results = { 5: [], 4: [] };
  const run = { stop: false };
  simRun = run;
  const saved = state;
  $('#simRun').classList.add('hidden'); $('#simStop').classList.remove('hidden'); $('#simProgress').classList.remove('hidden');
  $('#simBody').innerHTML = '';
  let done = 0;
  const finish = () => {
    state = saved; useBoard(state);
    $('#simRun').classList.remove('hidden'); $('#simStop').classList.add('hidden'); $('#simProgress').classList.add('hidden');
    $('#simBody').innerHTML = sizes.map((size) => summaryHTML(results[size], { title: `Plancia ${size}×${size} · ${borghi} ${borghi === 1 ? 'Borgo' : 'Borghi'}${run.stop ? ' (interrotta)' : ''}` })).join('');
    simRun = null;
  };
  const step = () => {
    if (run.stop || done >= jobs.length) { finish(); return; }
    const until = performance.now() + 40;
    while (done < jobs.length && performance.now() < until) {
      const record = simulateGame(jobs[done], Math.random, borghi);
      if (record) results[jobs[done]].push(record);
      done += 1;
    }
    useBoard(saved); // la plancia della partita in corso torna attiva tra un blocco e l'altro
    $('#simProgress i').style.width = `${(done / jobs.length) * 100}%`;
    $('#simProgress span').textContent = `${done} / ${jobs.length} partite`;
    setTimeout(step, 0);
  };
  step();
});
$('#simStop').addEventListener('click', () => { if (simRun) simRun.stop = true; });

// ---------- Flusso
function showHandoff() {
  if (state.mode !== 'hotseat' || state.winner !== null) return;
  $('#handoffTitle').textContent = `Tocca a ${player().name}`;
  $('#handoff').classList.remove('hidden');
}
// Turno dell'automa: si calcola tutto su una copia e poi si mostra una giocata alla volta.
function runAutoma() {
  clearTimeout(botTimer);
  resetHistory();
  botShow = null;
  render();
  const work = JSON.parse(JSON.stringify(state));
  const frames = [];
  try { playAutomaTurn(work, (snap, label, keys) => frames.push({ snap, label, keys })); }
  catch (error) { notify(error.message); return; }
  let i = 0;
  const next = () => {
    if (i < frames.length) {
      const f = frames[i++];
      state = useBoard(f.snap);
      botShow = { label: f.label, keys: f.keys };
      render();
      botTimer = setTimeout(next, 1400);
      return;
    }
    botShow = null;
    state = useBoard(work);
    save(); render();
    afterTurn();
  };
  botTimer = setTimeout(next, 500);
}
function afterTurn() {
  if (state.winner !== null || isOnline()) return;
  if (isBotTurn()) runAutoma();
  else showHandoff();
}
function startGame(mode, size = 5) {
  clearTimeout(botTimer);
  leaveOnline();
  state = newGame(Math.random, mode, null, size, { borghi: pickedBorghi('borghi') });
  selected.clear(); resetHistory(); attackMode = false; botShow = null;
  $('#setupModal').classList.add('hidden');
  $('#handoff').classList.add('hidden');
  hasSavedGame = true;
  save(); render();
  afterTurn();
}
function resetGame() {
  clearTimeout(botTimer);
  $('#handoff').classList.add('hidden');
  $('#cancelSetup').classList.toggle('hidden', state.winner !== null || (!hasSavedGame && !online.code));
  $('#p2pPanel').classList.add('hidden');
  $('#onlinePanel').classList.add('hidden');
  showMenu('menuMain');
  $('#setupModal').classList.remove('hidden');
}
// ---------- Menu iniziale: modalità → plancia
let pendingMode = null;
function showMenu(id) {
  for (const step of document.querySelectorAll('.menu-step')) step.classList.toggle('hidden', step.id !== id);
}
const pickedSize = (name) => Number(document.querySelector(`input[name="${name}"]:checked`)?.value || 5);
const pickedBorghi = (name) => Number(document.querySelector(`input[name="${name}"]:checked`)?.value ?? 2);

document.addEventListener('click', (event) => {
  if (!$('#setupModal').classList.contains('hidden')) return;
  if (event.target.closest('[data-action="new-game"]')) { resetGame(); return; }
  if (event.target.closest('#undoButton')) { undo(); return; }
  if (isLocked()) return;
  const permTarget = event.target.closest('[data-perm-target]');
  if (permTarget && attackMode) { const ids = selectedSwordIds() || []; act(() => attack(state, ids, permTarget.dataset.permTarget)); return; }
  const cardButton = event.target.closest('[data-card-id]');
  if (cardButton && cardButton.getAttribute('aria-disabled') !== 'true') {
    const id = Number(cardButton.dataset.cardId);
    if (selected.has(id)) selected.delete(id); else selected.add(id);
    render();
    return;
  }
  const choice = event.target.closest('[data-choice]');
  if (choice) { act(() => chooseTarget(state, Number(choice.dataset.choice))); return; }
  const cell = event.target.closest('[data-cell]');
  if (cell) {
    const index = Number(cell.dataset.cell);
    if (state.phase === 'actions' && attackMode) { const ids = selectedSwordIds() || []; act(() => attack(state, ids, index)); }
    else if (state.phase === 'actions') act(() => deploy(state, [...selected], index));
    else if (state.phase === 'effect') act(() => chooseTarget(state, index));
    return;
  }
  const build = event.target.closest('[data-build]');
  if (build) { act(() => buildAction(state, build.dataset.build)); return; }
  const market = event.target.closest('[data-market]');
  if (market && market.getAttribute('aria-disabled') !== 'true') { act(() => buy(state, market.dataset.market)); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'play-special') act(() => playSpecial(state, selectedCards()[0].id));
  if (action === 'attack-mode') { attackMode = true; render(); }
  if (action === 'cancel-attack') { attackMode = false; render(); }
  if (action === 'to-purchase') act(() => toPurchase(state));
  if (action === 'finish-build') act(() => finishBuild(state));
  if (action === 'skip-effect') act(() => skipEffect(state));
  if (action === 'refresh-market') act(() => refreshMarket(state));
  if (action === 'finish-purchase') act(() => finishPurchase(state));
  if (action === 'end-turn') { act(() => endTurn(state)); afterTurn(); }
  if (action === 'new-game') resetGame();
});
// ---------- Zoom: passando sopra una carta (mano o mercato) appare ingrandita accanto
function cardKeyOf(node) {
  if (node.dataset.zoomKey) return node.dataset.zoomKey;
  if (node.dataset.market) return node.dataset.market;
  const id = Number(node.dataset.cardId);
  return viewer().hand.find((item) => item.id === id)?.key;
}
function showZoom(node) {
  const key = cardKeyOf(node);
  const zoom = $('#cardZoom');
  if (!key) { zoom.classList.add('hidden'); return; }
  zoom.innerHTML = `<div class="tcard zoomed f${frameOf(key)}">${cardFace(key)}</div>`;
  zoom.classList.remove('hidden');
  const r = node.getBoundingClientRect();
  const w = zoom.offsetWidth, h = zoom.offsetHeight;
  let left = r.right + 14;
  if (left + w > innerWidth - 8) left = r.left - w - 14;
  if (left < 8) left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const top = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2));
  zoom.style.left = `${left}px`; zoom.style.top = `${top}px`;
}
document.addEventListener('mouseover', (event) => {
  const node = event.target.closest('[data-card-id],[data-market],[data-zoom-key]');
  if (node) showZoom(node); else $('#cardZoom').classList.add('hidden');
});
document.addEventListener('scroll', () => $('#cardZoom').classList.add('hidden'), true);
// ---------- Online con codice: collegamento diretto tra i due browser (PeerJS), senza database.
// Chi ospita tiene il tavolo; l'altro entra con il codice. Le mosse viaggiano direttamente tra i due.
const p2pKey = 'quattro-terre-p2p';
const PEER_PREFIX = 'quattroterre-r12-';
const peerOptions = () => window.QT_PEER_CONFIG || { debug: 0 };
function p2pStatus(text) { const node = $('#p2pStatus'); if (node) node.textContent = text; }
function saveP2P() {
  try { localStorage.setItem(p2pKey, JSON.stringify({ role: online.seat === 0 ? 'host' : 'guest', code: online.code, rev: online.rev, state: forSave(state) })); } catch { /* niente ripresa */ }
}
function sendP2P() {
  saveP2P();
  if (online.conn?.open) online.conn.send({ type: 'state', rev: online.rev, state: forSave(state) });
}
function applyRemote(msg) {
  if (msg?.type === 'hello') { if (online.seat === 0) sendP2P(); return; }
  if (msg?.type !== 'state' || typeof msg.rev !== 'number') return;
  if (msg.rev <= online.rev && state.mode === 'online') return;
  online.rev = msg.rev;
  state = useBoard(JSON.parse(JSON.stringify(msg.state)));
  selected.clear(); resetHistory(); attackMode = false;
  saveP2P();
  render();
}
function bindConn(conn) {
  online.conn = conn;
  conn.on('open', () => {
    online.ready = true;
    if (online.retry) online.retry.tries = 0;
    $('#setupModal').classList.add('hidden');
    notify(online.seat === 0 ? 'L’avversario è entrato: si gioca!' : 'Collegato al tavolo.');
    conn.send({ type: 'hello' });
    if (online.seat === 0) sendP2P();
    render();
  });
  conn.on('data', applyRemote);
  conn.on('close', () => {
    if (online.conn !== conn) return;
    online.ready = false;
    notify(online.seat === 0 ? 'Collegamento interrotto: aspetto che l’avversario rientri.' : 'Collegamento interrotto: provo a ricollegarmi…');
    if (online.seat === 1) scheduleRetry();
    render();
  });
  conn.on('error', () => { online.ready = false; render(); });
}
function newPeer(id) {
  if (!window.Peer) throw new Error('Serve la connessione a internet per l’online con codice.');
  return id ? new window.Peer(id, peerOptions()) : new window.Peer(peerOptions());
}
function hostP2P(resume = null) {
  leaveOnline();
  const code = resume?.code || Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
  Object.assign(online, { transport: 'p2p', code, seat: 0, ready: false, rev: resume?.rev || 1 });
  state = useBoard(resume?.state || newGame(Math.random, 'online', null, pickedSize('p2pSize'), { borghi: pickedBorghi('p2pBorghi') }));
  resetHistory();
  saveP2P();
  const peer = newPeer(PEER_PREFIX + code);
  online.peer = peer;
  p2pStatus('Apro il tavolo…');
  peer.on('open', () => { p2pStatus(`Tavolo ${code} aperto: manda il codice all’avversario.`); $('#setupModal').classList.add('hidden'); render(); });
  peer.on('connection', (conn) => {
    if (online.conn?.open) { conn.on('open', () => { conn.send({ type: 'full' }); setTimeout(() => conn.close(), 300); }); return; }
    bindConn(conn);
  });
  peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* riprova al prossimo avvio */ } });
  peer.on('error', (err) => {
    if (err.type === 'unavailable-id') {
      const tries = (resume?.tries || 0) + 1;
      p2pStatus('Riapro il tavolo con lo stesso codice…');
      if (tries <= 10) setTimeout(() => hostP2P({ code, rev: online.rev, state, tries }), 3000);
      else notify('Non riesco a riaprire il tavolo con lo stesso codice: ospitane uno nuovo.');
    }
    else notify(`Errore di collegamento (${err.type}).`);
  });
  render();
}
function joinP2P(raw, resume = null) {
  const code = String(raw || '').trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) throw new Error('Il codice del tavolo ha 4 lettere.');
  leaveOnline();
  Object.assign(online, { transport: 'p2p', code, seat: 1, ready: false, rev: resume?.rev || 0 });
  state = useBoard(resume?.state || newGame(Math.random, 'online'));
  resetHistory();
  const peer = newPeer();
  online.peer = peer;
  p2pStatus(`Mi collego al tavolo ${code}…`);
  const connect = () => {
    if (online.peer !== peer) return;
    const conn = peer.connect(PEER_PREFIX + code, { reliable: true });
    conn.on('data', (msg) => { if (msg?.type === 'full') notify('Il tavolo è già pieno.'); });
    bindConn(conn);
  };
  online.retry = { connect, tries: 0 };
  peer.on('open', connect);
  peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* niente */ } });
  peer.on('error', (err) => {
    if (err.type === 'peer-unavailable') {
      if (online.rev > 0 && online.retry.tries < 40) { scheduleRetry(); return; }
      p2pStatus(`Nessun tavolo ${code} aperto: controlla il codice, o chiedi a chi ospita di riaprirlo.`); notify(`Nessun tavolo ${code} aperto.`);
    }
    else notify(`Errore di collegamento (${err.type}).`);
  });
  render();
}
function scheduleRetry() {
  const r = online.retry;
  if (!r || online.transport !== 'p2p') return;
  r.tries += 1;
  clearTimeout(r.timer);
  r.timer = setTimeout(() => { if (!online.ready) r.connect(); }, 3000);
}
function leaveP2P() {
  clearTimeout(online.retry?.timer);
  online.retry = null;
  if (online.transport !== 'p2p') return;
  try { online.conn?.close(); online.peer?.destroy(); } catch { /* già chiuso */ }
  online.conn = null; online.peer = null; online.transport = online.db ? 'db' : null;
  try { localStorage.removeItem(p2pKey); } catch { /* niente */ }
}
$('#p2pMode').addEventListener('click', () => { $('#onlinePanel').classList.add('hidden'); $('#p2pPanel').classList.remove('hidden'); });
$('#hostP2P').addEventListener('click', () => { try { hostP2P(); } catch (e) { notify(e.message); } });
$('#joinP2P').addEventListener('click', () => { try { joinP2P($('#p2pCode').value); } catch (e) { notify(e.message); } });
$('#p2pCode').addEventListener('keydown', (event) => { if (event.key === 'Enter') { try { joinP2P(event.target.value); } catch (e) { notify(e.message); } } });

// ---------- Online: tavoli, ingresso, sincronizzazione
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const tableRef = (code) => online.db.doc(`tables/${code}`);
const forSave = (s) => { const copy = JSON.parse(JSON.stringify(s)); copy.log = copy.log.slice(0, 40); return copy; };
async function pushOnline() {
  if (online.transport === 'p2p') { online.rev += 1; sendP2P(); return; }
  if (!online.code) return;
  if (online.writing) { online.again = true; return; }
  online.writing = true;
  try {
    do {
      online.again = false;
      online.rev += 1;
      await tableRef(online.code).update({ state: forSave(state), rev: online.rev, status: state.winner !== null ? 'finished' : 'playing', updatedAt: Date.now() });
    } while (online.again);
  } catch (error) {
    notify(`La mossa non è stata salvata online (${error?.code || error?.message || 'errore'}). Ricarica la pagina.`);
  } finally { online.writing = false; }
}
async function loadNames(ids) {
  const missing = ids.filter((id) => id && !(id in online.names));
  if (!missing.length || !online.user?.profiles) return;
  try {
    const profiles = await online.user.profiles(missing);
    for (const id of missing) online.names[id] = profiles?.[id]?.name || 'giocatore';
    render(); renderLobby();
  } catch { /* I nomi restano generici. */ }
}
function onTable(snap) {
  if (!snap.exists) { notify('Il tavolo non esiste più.'); leaveOnline(); $('#setupModal').classList.remove('hidden'); return; }
  const data = snap.data();
  online.seats = [...data.seats];
  online.seat = online.seats.indexOf(online.uid);
  online.ready = !!(online.seats[0] && online.seats[1]);
  if (data.rev > online.rev || state.mode !== 'online') {
    online.rev = data.rev;
    state = useBoard(JSON.parse(JSON.stringify(data.state)));
    selected.clear(); resetHistory(); attackMode = false;
  }
  loadNames(online.seats);
  render();
}
function enterTable(code) {
  if (online.unsub) online.unsub();
  online.code = code; online.rev = 0; online.ready = false;
  try { localStorage.setItem(onlineKey, code); } catch { /* Niente ripresa automatica. */ }
  $('#setupModal').classList.add('hidden');
  $('#handoff').classList.add('hidden');
  const timer = setTimeout(() => notify('Il tavolo non risponde ancora: controlla la connessione.'), 10000);
  online.unsub = tableRef(code).onSnapshot((snap) => { if (!snap.metadata.fromCache) clearTimeout(timer); onTable(snap); },
    (error) => { clearTimeout(timer); notify(`Collegamento al tavolo perso (${error.code}). Ricarica la pagina.`); });
}
function leaveOnline() {
  leaveP2P();
  if (online.unsub) online.unsub();
  online.unsub = null; online.code = null; online.seat = null; online.ready = false; online.seats = [null, null];
  try { localStorage.removeItem(onlineKey); } catch { /* niente */ }
}
async function createTable() {
  let code;
  for (let i = 0; i < 5; i += 1) {
    code = Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
    const snap = await tableRef(code).get();
    if (!snap.exists) break;
  }
  const game = newGame(Math.random, 'online', null, pickedSize('dbSize'), { borghi: pickedBorghi('dbBorghi') });
  const now = Date.now();
  await tableRef(code).set({ code, status: 'open', seats: [online.uid, null], state: forSave(game), rev: 1, createdAt: now, updatedAt: now });
  enterTable(code);
}
async function joinTable(raw) {
  const code = String(raw || '').trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) throw new Error('Il codice del tavolo ha 4 lettere.');
  const ref = tableRef(code);
  const snap = await ref.get();
  if (!snap.exists) throw new Error('Nessun tavolo con questo codice.');
  const seats = [...snap.data().seats];
  if (!seats.includes(online.uid)) {
    if (seats[1]) throw new Error('Il tavolo è già pieno.');
    const lease = await ref.acquire({ holder: online.uid, ttlMs: 4000 });
    if (!lease.acquired) throw new Error('Qualcuno sta entrando in questo tavolo proprio ora: riprova tra un attimo.');
    const fresh = (await ref.get()).data();
    if (fresh.seats[1] && fresh.seats[1] !== online.uid) throw new Error('Il tavolo è già pieno.');
    await ref.update({ seats: [fresh.seats[0], online.uid], status: 'playing', updatedAt: Date.now() });
  }
  enterTable(code);
}
function renderLobby() {
  const list = $('#tableList');
  if (!list) return;
  const mine = online.tables.filter((t) => t.seats.includes(online.uid) && t.status !== 'finished');
  const open = online.tables.filter((t) => t.status === 'open' && !t.seats.includes(online.uid));
  const row = (t, label) => `<li><span><strong class="table-code">${esc(t.code)}</strong> ${t.seats.filter(Boolean).map((id) => esc(online.names[id] || 'giocatore')).join(' contro ')}</span><button type="button" class="secondary-button" data-join="${esc(t.code)}">${label}</button></li>`;
  list.innerHTML = [...mine.map((t) => row(t, 'Riprendi')), ...open.map((t) => row(t, 'Siediti'))].join('')
    || '<li class="empty">Nessun tavolo aperto: creane uno e manda il codice.</li>';
}
function openLobby() {
  $('#onlinePanel').classList.remove('hidden');
  if (online.lobbyUnsub) return;
  online.lobbyUnsub = online.db.collection('tables').where('status', 'in', ['open', 'playing']).limit(50).onSnapshot((snap) => {
    online.tables = snap.docs.map((d) => d.data()).filter((t) => Array.isArray(t.seats));
    loadNames(online.tables.flatMap((t) => t.seats));
    renderLobby();
  }, () => { $('#tableList').innerHTML = '<li class="empty">Elenco dei tavoli non disponibile: entra con il codice.</li>'; });
}
async function initOnline() {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const uid = await user.id();
    if (!uid) return;
    Object.assign(online, { db, user, uid, transport: 'db' });
    $('#onlineMode').classList.remove('hidden');
    let saved = null;
    try { saved = localStorage.getItem(onlineKey); } catch { /* niente */ }
    if (saved) await joinTable(saved).catch(() => leaveOnline());
  } catch { /* Senza database si gioca solo in locale. */ }
}
document.addEventListener('click', (event) => {
  const join = event.target.closest('[data-join]');
  if (join) joinTable(join.dataset.join).catch((e) => notify(e.message));
});
$('#onlineMode').addEventListener('click', () => { $('#p2pPanel').classList.add('hidden'); openLobby(); });
$('#createTable').addEventListener('click', () => createTable().catch((e) => notify(`Non riesco a creare il tavolo (${e?.code || e?.message}).`)));
$('#joinButton').addEventListener('click', () => joinTable($('#joinCode').value).catch((e) => notify(e.message)));
$('#joinCode').addEventListener('keydown', (event) => { if (event.key === 'Enter') joinTable(event.target.value).catch((e) => notify(e.message)); });

$('#newButton').addEventListener('click', resetGame);
$('#cancelSetup').addEventListener('click', () => { $('#setupModal').classList.add('hidden'); $('#onlinePanel').classList.add('hidden'); afterTurn(); });
document.querySelectorAll('[data-menu]').forEach((button) => button.addEventListener('click', () => {
  const menu = button.dataset.menu;
  if (menu === 'multi') { showMenu('menuMulti'); return; }
  pendingMode = menu;
  showMenu('menuBoard');
}));
document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => showMenu(button.dataset.back)));
$('#boardBack').addEventListener('click', () => showMenu(pendingMode === 'hotseat' ? 'menuMulti' : 'menuMain'));
document.querySelectorAll('.size-button[data-size]').forEach((button) => button.addEventListener('click', () => startGame(pendingMode || 'automa', Number(button.dataset.size))));
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => $(`#${button.dataset.close}`).classList.add('hidden')));
for (const id of ['cardsModal', 'dataModal', 'pnpModal', 'pileModal', 'statsModal', 'simModal']) $(`#${id}`).addEventListener('click', (event) => { if (event.target.id === id) $(`#${id}`).classList.add('hidden'); });
// ---------- Le carte: tutti i mazzi da consultare
const copies = (key) => CARDS[key].supply || 1;
// Se i due mazzi iniziali hanno le stesse carte, nell'elenco ne mostro uno solo.
const faceSig = (deck) => deck.map((k) => JSON.stringify(CARDS[k])).sort().join('|');
const sameStarters = () => faceSig(STARTER_DECKS[0]) === faceSig(STARTER_DECKS[1]);
function deckGroups(forPrint = false) {
  const byCost = [...MARKET_KEYS].sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name));
  return [
    ...(sameStarters() && !forPrint
      ? [{ title: 'Mazzo iniziale', note: 'uguale per i due giocatori', keys: STARTER_DECKS[0] }]
      : sameStarters()
        ? [{ title: 'Mazzo iniziale · giocatore 1', note: '', keys: STARTER_DECKS[0] }, { title: 'Mazzo iniziale · giocatore 2', note: '', keys: STARTER_DECKS[1] }]
        : [{ title: 'Mazzo iniziale 1', note: 'del primo giocatore', keys: STARTER_DECKS[0] }, { title: 'Mazzo iniziale 2', note: 'del secondo giocatore', keys: STARTER_DECKS[1] }]),
    { title: 'Mercato', note: 'in ordine di costo', keys: byCost },
    ...(JUNK_KEY ? [{ title: 'Sabotatori', note: 'entrano nel mazzo dell’avversario', keys: [JUNK_KEY] }] : []),
  ];
}
function renderCardsList() {
  $('#cardsList').innerHTML = deckGroups().map((g) => {
    // Le carte iniziali uguali hanno chiavi diverse: le raggruppo per faccia.
    const counts = new Map();
    for (const key of g.keys) {
      const face = cardFace(key);
      const entry = counts.get(face) || { key, n: 0 };
      entry.n += copies(key);
      counts.set(face, entry);
    }
    const total = [...counts.values()].reduce((sum, e) => sum + e.n, 0);
    return `<section class="cards-group"><h3>${g.title} <small>${g.note} · ${total} carte</small></h3><div class="cards-grid">${
      [...counts.values()].map(({ key, n }) => `<div class="list-card"><div class="tcard list f${frameOf(key)}" data-zoom-key="${key}">${cardFace(key)}</div>${n > 1 ? `<span class="copies">×${n}</span>` : ''}</div>`).join('')
    }</div></section>`;
  }).join('');
}
$('#cardsButton').addEventListener('click', () => { renderCardsList(); $('#cardsModal').classList.remove('hidden'); });
// ---------- Dati del mazzo: conteggi del mercato calcolati dalle carte attuali
function renderDeckData() {
  const market = MARKET_KEYS.map((k) => CARDS[k]);
  const kindOf = (c) => c.permanent ? 'perm' : c.type === 'Icone' ? 'icon' : 'spec';
  const sum = (list, f = () => 1) => list.reduce((n, c) => n + c.supply * f(c), 0);
  const total = sum(market);
  const row = (cells, tag = 'td') => `<tr>${cells.map((x, i) => `<${tag}${i ? ' class="num"' : ''}>${x}</${tag}>`).join('')}</tr>`;
  const table = (head, rows, foot) => `<table class="stats-table"><thead>${row(head, 'th')}</thead><tbody>${rows.map((r) => row(r)).join('')}${foot ? row(foot.map((x) => `<b>${x}</b>`)) : ''}</tbody></table>`;
  const of = (kind) => market.filter((c) => kindOf(c) === kind);
  const kinds = [['Carte con icone', of('icon')], ['Carte speciali', of('spec')], ['Permanenti', of('perm')]];
  const costs = [...new Set(market.map((c) => c.cost))].sort((a, b) => a - b);
  const amount = (c, kind) => c.effects.reduce((n, code) => { const m = code.match(/^([A-Z_]+?)(\d)$/); return n + (m && m[1] === kind ? Number(m[2]) : 0); }, 0);
  const numeric = [['Pesca', 'PESCA'], ['Oro', 'ORO'], ['Elimina', 'ELIMINA'], ['Scarta', 'SCARTA'], ['Sabota', 'SABOTA'], ['Sabota in cima', 'SABOTA_TOP']]
    .map(([name, kind]) => [name, market.filter((c) => amount(c, kind)), (c) => amount(c, kind), kind.replace('_TOP', '')]).filter(([, list]) => list.length);
  const isNumeric = (c) => c.effects.every((code) => /^(PESCA|ORO|ELIMINA|SCARTA|SABOTA|SABOTA_TOP)\d$/.test(code));
  const others = market.filter((c) => c.effects.length && !isNumeric(c)).sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  const icons = [1, 2, 3, 4, 'J', 'L'].map((t) => [t === 'L' ? 'Lago' : TERRAINS[t].name, market.filter((c) => c.icons[t]), (c) => c.icons[t]]);
  $('#dataBody').innerHTML = `<div class="stats-block">
    <h4>Tipi di carta</h4>${table(['', 'Carte diverse', 'Copie', '% copie'], kinds.map(([n, l]) => [n, l.length, sum(l), `${Math.round(100 * sum(l) / total)}%`]), ['Totale', market.length, total, '100%'])}
    <p>Costo medio per copia: <b>${(sum(market, (c) => c.cost) / total).toFixed(2).replace('.', ',')}</b></p>
    <h4>Carte per costo</h4>${table(['Costo', 'Carte diverse', 'Copie', 'Con icone', 'Speciali', 'Permanenti'], costs.map((k) => { const l = market.filter((c) => c.cost === k); return [k, l.length, sum(l), ...['icon', 'spec', 'perm'].map((t) => sum(l.filter((c) => kindOf(c) === t)) || '–')]; }), ['Totale', market.length, total, ...['icon', 'spec', 'perm'].map((t) => sum(of(t)))])}
    <h4>Icone</h4>${table(['Icona', 'Carte diverse', 'Copie', 'Icone in tutto'], icons.map(([n, l, f]) => [n, l.length, sum(l), sum(l, f)]))}
    <h4>Effetti con un numero</h4>${table(['Effetto', 'Carte diverse', 'Copie', 'Quantità in tutto'], numeric.map(([n, l, f, kind]) => [`${pic(kind)} ${n}`, l.length, sum(l), sum(l, f)]))}
    <p>Quantità in tutto = copie × numero dell’effetto. Pesca, Oro ed Elimina comprendono gli edifici.</p>
    <h4>Effetti speciali</h4><table class="stats-table"><thead><tr><th>Carta</th><th>Effetto</th><th class="num">Costo</th><th class="num">Copie</th></tr></thead><tbody>${others.map((c) => `<tr><td>${c.name}</td><td>${c.text}</td><td class="num">${c.cost}</td><td class="num">${c.supply}</td></tr>`).join('')}</tbody></table>
  </div>`;
}
$('#dataButton').addEventListener('click', () => { renderDeckData(); $('#dataModal').classList.remove('hidden'); });
// ---------- Print & play: fogli A4 con 9 carte 63×88 mm, generati dalle carte attuali
function pnpPages(withBacks) {
  const pages = [];
  for (const g of deckGroups(true)) {
    const list = g.keys.flatMap((key) => Array(copies(key)).fill(key));
    for (let i = 0; i < list.length; i += 9) {
      const chunk = list.slice(i, i + 9);
      pages.push({ label: g.title, cards: chunk.map((key) => `<div class="tcard pnp f${frameOf(key)}">${cardFace(key)}</div>`) });
      if (withBacks) {
        // Il retro di ogni riga va a specchio, così coincide stampando fronte-retro sul lato lungo.
        const backs = Array.from({ length: 9 }, (_, k) => {
          const row = Math.floor(k / 3), col = 2 - (k % 3);
          return row * 3 + col < chunk.length ? `<div class="pnp-back"><span>✦</span><b>Quattro Terre</b><small>${g.title}</small></div>` : '<div class="pnp-empty"></div>';
        });
        pages.push({ label: `${g.title} · retro`, cards: backs });
      }
    }
  }
  return pages;
}
function cardCount() { return deckGroups(true).reduce((sum, g) => sum + g.keys.reduce((n, key) => n + copies(key), 0), 0); }
$('#pnpButton').addEventListener('click', () => {
  const pages = pnpPages(false).length;
  $('#pnpSummary').textContent = `${cardCount()} carte su ${pages} fogli: i due mazzi iniziali, il mercato e Sabotatori, ciascuno a partire da un foglio nuovo.`;
  $('#pnpModal').classList.remove('hidden');
});
$('#pnpPrint').addEventListener('click', () => {
  const pages = pnpPages($('#pnpBacks').checked);
  $('#printArea').innerHTML = pages.map((page, i) => `<section class="pnp-page"><header>Quattro Terre · regole 1.3 · mazzo v1.33 — ${page.label}<span>${i + 1}/${pages.length}</span></header><div class="pnp-sheet">${page.cards.join('')}</div></section>`).join('');
  document.body.classList.add('printing');
  setTimeout(() => window.print(), 50);
});
window.addEventListener('afterprint', () => { document.body.classList.remove('printing'); $('#printArea').innerHTML = ''; });
$('#rulesButton').addEventListener('click', () => $('#rulesModal').classList.remove('hidden'));
$('#closeRules').addEventListener('click', () => $('#rulesModal').classList.add('hidden'));
$('#rulesModal').addEventListener('click', (event) => { if (event.target.id === 'rulesModal') $('#rulesModal').classList.add('hidden'); });
$('#revealButton').addEventListener('click', () => $('#handoff').classList.add('hidden'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { for (const id of ['rulesModal', 'cardsModal', 'dataModal', 'pnpModal', 'pileModal', 'statsModal']) $(`#${id}`).classList.add('hidden'); if (attackMode) { attackMode = false; render(); } }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.target.closest('input')) { event.preventDefault(); undo(); }
});
$('#pieceLegend').innerHTML = `<span>${discSvg(0, 'mini')}${discSvg(1, 'mini')} disco: controlla chi sta in cima</span>`;
let savedOnline = null;
let savedP2P = null;
try { savedOnline = localStorage.getItem(onlineKey); savedP2P = JSON.parse(localStorage.getItem(p2pKey)); } catch { /* niente */ }
if (!window.claude?.use && window.Peer) $('#p2pMode').classList.remove('hidden');
if (savedP2P && !window.claude?.use) {
  savedOnline = null;
  setTimeout(() => {
    try { if (savedP2P.role === 'host') hostP2P(savedP2P); else joinP2P(savedP2P.code, savedP2P); }
    catch { $('#setupModal').classList.remove('hidden'); }
  }, 0);
}
if (state.mode === 'online') { state = newGame(); hasSavedGame = false; }
render();
if (!hasSavedGame && !savedOnline && !savedP2P) $('#setupModal').classList.remove('hidden');
else if (!savedOnline && !savedP2P) afterTurn();
initOnline().then(() => { if (savedOnline && !online.code) $('#setupModal').classList.remove('hidden'); });
void isLake;
