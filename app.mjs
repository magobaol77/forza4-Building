import { GRID, TERRAINS, CARDS, DISCS, REFRESH_COST, WIN_CODES, WIN_TEXT, terrainAt, isLake, coordOf, topOf, reserveLeft, controlledCount,
  placeCost, canStack, newGame, playSpecial, canDeploy, secondPlacementOk, deploy, deployBudget, buildOptions, buildAction, finishBuild,
  effectTargets, chooseTarget, skipEffect, toPurchase, buy, canBuy, refreshMarket, finishPurchase, endTurn, pendingWin, ownedWinCodes } from './engine.mjs';
import { playAutomaTurn } from './ai.mjs';
import { cardFace, frameOf, discSvg } from './card-face.mjs';

const storageKey = 'quattro-terre-prototipo-r12';
const $ = (selector) => document.querySelector(selector);
let state;
let hasSavedGame = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved?.version === 10 && saved.board?.length === 25) { state = saved; hasSavedGame = true; }
} catch { /* Mostriamo la scelta della modalità. */ }
if (!state) state = newGame();
const selected = new Set();
let toastTimer;
let botTimer;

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
  try { fn(); selected.clear(); save(); render(); if (isOnline()) pushOnline(); }
  catch (error) { notify(error.message || 'Mossa non valida.'); }
}

// ---------- Carte
function cardMarkup(item, { selectable = true } = {}) {
  const active = selected.has(item.id);
  return `<button type="button" class="tcard f${frameOf(item.key)} ${active ? 'selected' : ''}" data-card-id="${item.id}" aria-pressed="${active}" ${selectable ? '' : 'aria-disabled="true"'}>${cardFace(item.key)}</button>`;
}
const selectedCards = () => player().hand.filter((item) => selected.has(item.id));

// ---------- Plancia
function stackMarkup(cell) {
  if (!cell.stack.length) return '';
  const shown = cell.stack.slice(-5);
  const hidden = cell.stack.length - shown.length;
  return `<span class="pile">${shown.map((p, i) => discSvg(p, i === shown.length - 1 ? 'top' : '')).join('')}</span>${cell.stack.length > 1 || hidden ? `<b class="pile-count">${cell.stack.length}</b>` : ''}`;
}
function deployPreview(index) {
  if (isLocked() || !canDeploy(state) || !selected.size) return false;
  if (!secondPlacementOk(state, index)) return false;
  try {
    const b = deployBudget(state, [...selected], index);
    const cell = state.board[index];
    const canPlace = canStack(state.board, index) && b.icons >= placeCost(state.board, index);
    const canWar = b.war && cell.stack.length && topOf(cell) !== state.current && b.icons >= cell.stack.length;
    return canPlace || canWar;
  } catch { return false; }
}
function renderBoard() {
  const targets = state.phase === 'effect' && !isLocked() ? effectTargets(state) : [];
  const pickedFrom = state.effect?.from;
  $('#board').innerHTML = GRID.flatMap((row, r) => row.map((terrain, c) => {
    const index = r * 5 + c;
    const info = TERRAINS[terrain];
    const cell = state.board[index];
    const owner = topOf(cell);
    const classes = ['cell', info.className,
      deployPreview(index) ? 'can-place' : '',
      targets.includes(index) ? 'targetable' : '',
      pickedFrom === index ? 'building' : '',
      state.build?.cell === index ? 'building' : '',
      state.winningLine?.includes(index) ? 'winning' : '',
      owner === 0 ? 'own-ochre' : owner === 1 ? 'own-indigo' : ''].join(' ');
    const status = owner === null ? 'libero' : `controllo di ${state.players[owner].name}, pila di ${cell.stack.length}`;
    return `<button type="button" class="${classes}" data-cell="${index}" aria-label="${coordOf(index)}, ${info.name}, ${status}">
      ${terrain ? '' : '<span class="terrain-num">≈</span>'}<span class="terrain-name">${info.name}</span>
      ${terrain ? '' : '<span class="lake-jolly" title="Nel lago: 1 solo disco, paga 3 Jolly">★★★</span>'}
      <span class="pieces">${stackMarkup(cell)}</span>
    </button>`;
  })).join('');
}

// ---------- Turno
const PHASES = { actions: 'Fase 1 · Speciali e piazzamento', build: 'Fase 1 · Piazzamento', effect: 'Fase 1 · Effetto', purchase: 'Fase 2 · Acquisti', end: 'Fase 3 · Fine turno', finished: 'Partita conclusa' };
function renderTurn() {
  const p = player();
  const won = state.winner !== null;
  const color = won ? state.winner : state.current;
  $('#turnPanel').className = `turn-panel ${color === 0 ? 'ochre' : 'indigo'}`;
  const title = !won ? `Turno di ${p.name}${who(state.current)}` : `${state.players[state.winner].name}${who(state.winner)} ha vinto!`;
  const coins = `${['purchase', 'end'].includes(state.phase) || state.coins ? `<span class="coin-pill" title="Monete del turno">◉ ${state.coins}</span>` : ''}<span class="coin-pill oro" title="Oro: si conserva">⬢ ${p.oro}</span>`;
  $('#turnPanel').innerHTML = `<div class="turn-player"><span class="player-dot ${color === 1 ? 'indigo' : ''}"></span>${title}</div><div class="turn-step">${coins}Round ${state.turn} · ${PHASES[state.phase]}</div>`;
  const v = viewer();
  $('#deckInfo').textContent = `${isOnline() ? `Tu sei ${v.name} · ` : ''}Mazzo ${v.deckSide + 1} · ${v.deck.length} nel mazzo · ${v.discard.length} negli scarti${v.trashed.length ? ` · ${v.trashed.length} eliminate` : ''}${v.aside.length ? ` · ${v.aside.length} da parte` : ''}`;
}
function renderHand() {
  if (isOnline()) {
    const hand = viewer().hand;
    const selectable = !isLocked() && state.phase === 'actions';
    $('#hand').innerHTML = hand.length ? hand.map((item) => cardMarkup(item, { selectable })).join('') : '<p class="action-hint">Nessuna carta in mano.</p>';
    return;
  }
  if (isBotTurn()) { $('#hand').innerHTML = `<p class="action-hint">L’automa ha ${player().hand.length} carte in mano.</p>`; return; }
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
  if (isBotTurn()) { summary.textContent = 'L’automa sta scegliendo la mossa.'; bar.innerHTML = '<span class="action-hint">Attendi il tuo turno…</span>'; return; }
  const sel = selectedCards();
  if (state.phase === 'actions') {
    const special = sel.length === 1 && CARDS[sel[0].key].type === 'Speciale' ? sel[0] : null;
    const canPlace = canDeploy(state);
    let hint;
    if (!canPlace) hint = state.t.noPlace ? 'In questo turno non puoi piazzare. Puoi ancora giocare Speciali, poi passa agli acquisti.' : 'Hai piazzato. Puoi ancora giocare Speciali, poi passa agli acquisti.';
    else if (special) hint = 'Gioca la Speciale selezionata, oppure deselezionala e scegli carte icona.';
    else if (sel.length) hint = 'Clicca un territorio evidenziato per pagare con queste carte.';
    else hint = 'Seleziona carte icona e clicca un territorio, oppure seleziona una Speciale per giocarla.';
    summary.innerHTML = hint + turnFlags();
    bar.innerHTML = `${special ? `<button class="primary-button" type="button" data-action="play-special">Gioca ${CARDS[special.key].name}</button>` : ''}
      <button class="secondary-button" type="button" data-action="to-purchase">Passa agli acquisti</button>
      <span class="action-hint">Costo di un disco = numero di dischi nella pila dopo averlo messo (1°: 1 icona, 2°: 2, 3°: 3…). Lago: 1 disco, 3 Jolly.</span>`;
  } else if (state.phase === 'build') {
    const b = state.build;
    summary.innerHTML = `Territorio <strong>${coordOf(b.cell)}</strong> (${TERRAINS[terrainAt(b.cell)].name}): <strong>${b.icons}</strong> ${b.icons === 1 ? 'icona' : 'icone'} da spendere${b.war ? ' · <strong class="bonus">Guerra attiva</strong>' : ''}. ${b.war && !b.removed && !b.placed ? 'Con la Guerra rimuovi prima, poi piazzi.' : ''}`;
    bar.innerHTML = buildOptions(state).map((o) => `<button class="secondary-button build-button" type="button" data-build="${o.kind}" ${o.enabled ? '' : 'disabled'}>${o.label}<small>${o.cost}</small></button>`).join('')
      + '<button class="primary-button" type="button" data-action="finish-build">Termina piazzamento</button>';
  } else if (state.phase === 'effect') {
    const e = state.effect;
    const prompts = {
      SCAMBIA: 'Scegli una pila di almeno 2 dischi: il disco in cima scende in seconda posizione.',
      RIBALTA: 'Scegli una pila di almeno 2 dischi da ribaltare.',
      ABBATTI: 'Scegli un territorio: rimuovi il disco in cima alla pila.',
      SPOSTA: e.from === undefined ? 'Scegli una pila con un tuo disco in cima.' : 'Scegli un territorio adiacente senza dischi.',
      ELIMINA: `Scegli una carta della mano o degli scarti da togliere dal gioco (ancora ${e.n - e.done}).`,
      SCRUTA: 'Scegli la carta da prendere in mano; le altre tornano in cima al mazzo.',
    };
    summary.innerHTML = `<strong>${e.name}</strong> (${e.source}). ${prompts[e.kind] || ''}`;
    bar.innerHTML = `<button class="secondary-button" type="button" data-action="skip-effect">${e.done ? 'Fine' : 'Salta effetto'}</button>`;
    if (['ELIMINA', 'SCRUTA'].includes(e.kind)) {
      const p = player();
      const pool = e.kind === 'SCRUTA' ? e.cards : [...p.hand, ...p.discard];
      const fromDiscard = new Set(p.discard.map((item) => item.id));
      const where = (item) => (e.kind === 'SCRUTA' ? CARDS[item.key].type : fromDiscard.has(item.id) ? 'scarti' : 'mano');
      extra.innerHTML = `<div class="choice-row">${pool.map((item) => `<button type="button" class="choice-card" data-choice="${item.id}"><strong>${CARDS[item.key].name}</strong><span>${where(item)}</span></button>`).join('')}</div>`;
    }
  } else if (state.phase === 'purchase') {
    summary.innerHTML = `Le carte rimaste in mano sono state spese: hai <strong>${state.coins}</strong> monete e <strong>${player().oro}</strong> oro. Compra quante carte vuoi: si usano prima le monete, poi l’oro. Le carte comprate vanno in cima al mazzo (Guerra imminente e Vittoria negli scarti). ${state.boughtThisTurn ? '' : 'Se non compri nulla prendi 1 oro.'}`;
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
  $('#market').innerHTML = state.market.map((key, i) => {
    const affordable = !isLocked() && canBuy(state, key);
    return `<button type="button" class="tcard market f${frameOf(key)} ${affordable ? 'affordable' : ''}" data-market="${key}" data-slot="${i}" ${affordable ? '' : 'aria-disabled="true"'}>${cardFace(key)}</button>`;
  }).join('');
  $('#marketInfo').textContent = `${state.marketDeck.length} carte nel mazzo mercato · ${state.marketDiscard.length} scartate`;
}
function renderScore() {
  $('#score').innerHTML = state.players.map((p, index) => `<div class="score-item"><span class="player-dot ${index ? 'indigo' : ''}"></span><div><div><strong>${controlledCount(state.board, index)}</strong> territori · ${p.name}${who(index)} <span class="deck-tag">mazzo ${p.deckSide + 1}</span></div>
    <span>${discSvg(index, 'mini')} ${reserveLeft(state.board, index)}/${DISCS} dischi in riserva · ⬢ ${p.oro} oro</span>
    ${p.handSize > 5 || p.income ? `<span class="bonus">${p.handSize > 5 ? `mano da ${p.handSize}` : ''}${p.handSize > 5 && p.income ? ' · ' : ''}${p.income ? `rendita ${p.income} oro` : ''}</span>` : ''}</div></div>`).join('');
  $('#aid').innerHTML = WIN_CODES.map((code) => {
    const owners = state.players.map((p, i) => (ownedWinCodes(p).includes(code) ? i : null)).filter((i) => i !== null);
    return `<li><span class="aid-slots">${[0, 1].map((i) => `<span class="aid-slot">${owners.includes(i) ? discSvg(i, 'mini') : ''}</span>`).join('')}</span><span><strong>${WIN_TEXT[code]}</strong><em>${code === 'WIN_EDGE' ? 'Catena di territori tuoi, adiacenti in orizzontale o verticale, da un bordo al bordo opposto.' : `3 territori tuoi in fila (orizzontale, verticale o diagonale), almeno uno ${code === 'WIN_MONT' ? 'Montagna' : 'Collina'}.`}</em></span></li>`;
  }).join('') + '<li class="aid-note">Il disco indica chi possiede la carta. Vale solo nel turno in cui la giochi.</li>';
  $('#log').innerHTML = state.log.slice(0, 10).map((entry) => `<li>${entry}</li>`).join('');
}
function render() { $('#cardZoom')?.classList.add('hidden'); renderBoard(); renderTurn(); renderHand(); renderActions(); renderMarket(); renderScore(); }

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
  if (state.winner !== null || isOnline()) return;
  if (isBotTurn()) runAutoma();
  else showHandoff();
}
function startGame(mode) {
  clearTimeout(botTimer);
  leaveOnline();
  state = newGame(Math.random, mode);
  selected.clear();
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
  $('#setupModal').classList.remove('hidden');
}

document.addEventListener('click', (event) => {
  if (!$('#setupModal').classList.contains('hidden')) return;
  if (event.target.closest('[data-action="new-game"]')) { resetGame(); return; }
  if (isLocked()) return;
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
    if (state.phase === 'actions') act(() => deploy(state, [...selected], index));
    else if (state.phase === 'effect') act(() => chooseTarget(state, index));
    return;
  }
  const build = event.target.closest('[data-build]');
  if (build) { act(() => buildAction(state, build.dataset.build)); return; }
  const market = event.target.closest('[data-market]');
  if (market && market.getAttribute('aria-disabled') !== 'true') { act(() => buy(state, market.dataset.market)); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'play-special') act(() => playSpecial(state, selectedCards()[0].id));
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
  const node = event.target.closest('[data-card-id],[data-market]');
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
  state = JSON.parse(JSON.stringify(msg.state));
  selected.clear();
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
  state = resume?.state || newGame(Math.random, 'online');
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
  if (resume?.state) state = resume.state; else state = { ...newGame(Math.random, 'online') };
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
$('#p2pMode').addEventListener('click', () => $('#p2pPanel').classList.remove('hidden'));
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
    state = JSON.parse(JSON.stringify(data.state));
    selected.clear();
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
  const game = newGame(Math.random, 'online');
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
$('#onlineMode').addEventListener('click', openLobby);
$('#createTable').addEventListener('click', () => createTable().catch((e) => notify(`Non riesco a creare il tavolo (${e?.code || e?.message}).`)));
$('#joinButton').addEventListener('click', () => joinTable($('#joinCode').value).catch((e) => notify(e.message)));
$('#joinCode').addEventListener('keydown', (event) => { if (event.key === 'Enter') joinTable(event.target.value).catch((e) => notify(e.message)); });

$('#newButton').addEventListener('click', resetGame);
$('#cancelSetup').addEventListener('click', () => { $('#setupModal').classList.add('hidden'); $('#onlinePanel').classList.add('hidden'); afterTurn(); });
document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => startGame(button.dataset.mode)));
$('#rulesButton').addEventListener('click', () => $('#rulesModal').classList.remove('hidden'));
$('#closeRules').addEventListener('click', () => $('#rulesModal').classList.add('hidden'));
$('#rulesModal').addEventListener('click', (event) => { if (event.target.id === 'rulesModal') $('#rulesModal').classList.add('hidden'); });
$('#revealButton').addEventListener('click', () => $('#handoff').classList.add('hidden'));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') $('#rulesModal').classList.add('hidden'); });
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
