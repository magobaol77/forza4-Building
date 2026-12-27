import { CARDS, newGame, useBoard } from './engine.mjs';
import { playAutoTurn } from './ai.mjs';

// ---------- Statistiche: un record per partita finita, sia giocata sia simulata.
/** Riassunto di una partita finita: round, chi ha vinto (primo o secondo), come, e tutti gli acquisti. */
export function gameRecord(state, source = 'giocata') {
  const size = Math.round(Math.sqrt(state.grid.length));
  return {
    date: new Date().toISOString(),
    source,
    mode: state.mode,
    size,
    borghi: state.borghi || 0,
    rounds: state.turn,
    shufflesFirst: state.players[state.first].shuffles || 0,
    shufflesSecond: state.players[1 - state.first].shuffles || 0,
    winnerFirst: state.winner === state.first,
    winnerName: state.players[state.winner]?.name || '',
    reason: state.endReason || '',
    automa: state.mode === 'automa' ? (state.first === 1 ? 'primo' : 'secondo') : null,
    purchases: (state.purchases || []).map((p) => ({ first: p.first, key: p.key, name: CARDS[p.key]?.name || p.key, turn: p.turn })),
  };
}

/** Modo di vittoria senza il nome della carta tra parentesi: «tris (Reggia)» → «tris». */
export const reasonLabel = (reason) => reason.replace(/\s*\(.*\)\s*$/, '') || '—';

/** Numeri aggregati di un insieme di partite. */
export function summarize(records) {
  const n = records.length;
  const out = { n, avgRounds: 0, minRounds: 0, maxRounds: 0, firstWins: 0, reasons: {}, cards: [], humanWins: 0, automaGames: 0, avgShuffles: 0, avgShufflesFirst: 0, avgShufflesSecond: 0, avgShufflesWinner: 0, avgShufflesLoser: 0 };
  if (!n) return out;
  const rounds = records.map((r) => r.rounds);
  out.avgRounds = rounds.reduce((a, b) => a + b, 0) / n;
  out.minRounds = Math.min(...rounds);
  out.maxRounds = Math.max(...rounds);
  // Rimescolamenti: solo le partite che hanno il dato (registrate dalla v0.23).
  const withSh = records.filter((r) => Number.isInteger(r.shufflesFirst));
  out.shuffleGames = withSh.length;
  const sh = (r) => [r.shufflesFirst, r.shufflesSecond];
  const avg = (f) => (withSh.length ? withSh.reduce((a, r) => a + f(r), 0) / withSh.length : 0);
  out.maxShuffles = withSh.length ? Math.max(...withSh.flatMap(sh)) : 0;
  out.avgShufflesFirst = avg((r) => sh(r)[0]);
  out.avgShufflesSecond = avg((r) => sh(r)[1]);
  out.avgShuffles = (out.avgShufflesFirst + out.avgShufflesSecond) / 2;
  out.avgShufflesWinner = avg((r) => (r.winnerFirst ? sh(r)[0] : sh(r)[1]));
  out.avgShufflesLoser = avg((r) => (r.winnerFirst ? sh(r)[1] : sh(r)[0]));
  const cards = new Map();
  for (const r of records) {
    if (r.winnerFirst) out.firstWins += 1;
    const label = reasonLabel(r.reason);
    out.reasons[label] = (out.reasons[label] || 0) + 1;
    if (r.automa) {
      out.automaGames += 1;
      const humanFirst = r.automa === 'secondo';
      if (humanFirst === r.winnerFirst) out.humanWins += 1;
    }
    for (const p of r.purchases) {
      const c = cards.get(p.name) || { name: p.name, bought: 0, byFirst: 0, byWinner: 0, turns: 0 };
      c.bought += 1;
      if (p.first) c.byFirst += 1;
      if (p.first === r.winnerFirst) c.byWinner += 1;
      c.turns += p.turn;
      cards.set(p.name, c);
    }
  }
  out.cards = [...cards.values()]
    .map((c) => ({ ...c, winRate: c.byWinner / c.bought, avgTurn: c.turns / c.bought }))
    .sort((a, b) => b.bought - a.bought || a.name.localeCompare(b.name));
  return out;
}

const pad = (x) => String(x).padStart(2, '0');
const localDate = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
/** CSV per Excel in italiano: separatore «;», una riga per partita. */
export function toCSV(records) {
  const cell = (v) => {
    const s = String(v ?? '');
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const buys = (r, first) => r.purchases.filter((p) => p.first === first).map((p) => `T${p.turn} ${p.name}`).join(' | ');
  const head = ['data', 'tipo', 'modalità', 'plancia', 'borghi', 'round', 'vince', 'vincitore', 'modo di vittoria', 'automa', 'rimescolamenti primo', 'rimescolamenti secondo', 'acquisti primo giocatore', 'acquisti secondo giocatore'];
  const rows = records.map((r) => [
    localDate(r.date), r.source, { hotseat: 'stesso dispositivo', automa: 'contro automa', online: 'online' }[r.mode] || r.mode,
    `${r.size}×${r.size}`, r.borghi ?? 0, r.rounds, r.winnerFirst ? 'primo' : 'secondo', r.winnerName, r.reason, r.automa || '', r.shufflesFirst ?? '', r.shufflesSecond ?? '',
    buys(r, true), buys(r, false),
  ]);
  return `\ufeff${[head, ...rows].map((row) => row.map(cell).join(';')).join('\r\n')}`;
}

/** Una partita automa contro automa fino alla fine. */
export function simulateGame(size = 5, random = Math.random, borghi = 0) {
  const state = newGame(random, 'hotseat', null, size, { borghi });
  let guard = 0;
  while (state.winner === null && guard < 400) { useBoard(state); playAutoTurn(state); guard += 1; }
  return state.winner === null ? null : gameRecord(state, 'simulata');
}
