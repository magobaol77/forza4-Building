import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, STARTER_DECKS, LINES, TILES, START_ORO, newGame, topOf, reserveLeft, deploy, buildAction, finishBuild, playSpecial,
  effectTargets, chooseTarget, toPurchase, buy, refreshMarket, finishPurchase, endTurn, winningShape, secondPlacementOk,
  useBoard } from './engine.mjs';
import { playAutoTurn, playAutomaTurn } from './ai.mjs';
import * as E from './engine.mjs';
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

// Plancia fissa per i test: laghi in C1, B3, C3.
const GRID = [1, 1, 0, 1, 1, 3, 2, 3, 4, 4, 2, 0, 0, 4, 2, 3, 2, 3, 4, 4, 2, 3, 2, 3, 2];
const keyWith = (fn) => Object.keys(CARDS).find((key) => CARDS[key].supply && fn(CARDS[key]));
const keyFx = (code) => keyWith((c) => c.effects.includes(code));
let nextId = 5000;
const give = (game, ...keys) => {
  const cards = keys.map((key) => ({ id: nextId++, key }));
  game.players[game.current].hand = cards;
  return cards.map((c) => c.id);
};
const icon = (terrain, n = 1) => keyWith((c) => !c.swords && !c.effects.length && Object.keys(c.icons).length === 1 && c.icons[terrain] === n);
const fresh = () => { const g = newGame(() => 0.1, 'hotseat', GRID); g.current = 0; g.first = 0; return g; };
const put = (game, index, ...owners) => { game.board[index].stack = owners; };

test('plancia modulare, mazzi iniziali identici, mercato senza carte a 0 copie', () => {
  const g = newGame(() => 0.4);
  assert.equal(g.grid.length, 25);
  assert.deepEqual([...g.grid].sort(), [...TILES].sort());
  assert.equal(LINES.length, 28);
  for (const [index, player] of g.players.entries()) {
    const side = index === g.first ? 0 : 1;
    assert.equal(player.hand.length + player.deck.length, 10);
    assert.equal(player.hand.length, side === 0 ? 4 : 5);
    assert.equal(player.oro, START_ORO[side]);
  }
  const faces = (d) => d.map((k) => JSON.stringify(CARDS[k])).sort();
  assert.deepEqual(faces(STARTER_DECKS[0]), faces(STARTER_DECKS[1]));
  // Mazzo v1.29: 1 icona per terreno e 1 Jolly con 1 moneta, 3 Garzoni, 2 Nullafacenti senza nulla; 8 monete.
  assert.ok(STARTER_DECKS[0].some((k) => CARDS[k].icons.J && !CARDS[k].effects.length && CARDS[k].type === 'Icone'));
  assert.equal(STARTER_DECKS[0].filter((k) => CARDS[k].name === 'Garzone').length, 3);
  const idle = STARTER_DECKS[0].filter((k) => CARDS[k].name === 'Nullafacente');
  assert.equal(idle.length, 2);
  assert.ok(idle.every((k) => !CARDS[k].coins && !Object.keys(CARDS[k].icons).length && !CARDS[k].effects.length));
  assert.ok(E.MARKET_KEYS.every((k) => !['Ambulante', 'Mercante', 'Capomastro'].includes(CARDS[k].name)));
  assert.equal(STARTER_DECKS[0].reduce((sum, k) => sum + CARDS[k].coins, 0), 8);
  // Mazzo v1.28: le quattro carte Vittoria sono nel mercato, permanenti.
  const wins = E.MARKET_KEYS.filter((k) => CARDS[k].effects.some((e) => e.startsWith('WIN_')));
  assert.deepEqual(wins.map((k) => `${CARDS[k].name} ${CARDS[k].cost}`).sort(), ['Cittadella 7', 'Palazzo reale 8', 'Torri di confine 6', 'Zecca 7']);
  assert.ok(wins.every((k) => CARDS[k].permanent));
});

test('costo crescente e lago vietato al piazzamento normale', () => {
  const g = fresh();
  deploy(g, give(g, icon(2, 2), icon(2, 1)), 6); // B2 Collina, 3 icone
  buildAction(g, 'place'); buildAction(g, 'place');
  assert.deepEqual(g.board[6].stack, [0, 0]);
  assert.throws(() => buildAction(g, 'place'), /non è possibile/);
  finishBuild(g);
  const h = fresh();
  assert.throws(() => deploy(h, give(h, keyWith((c) => c.icons.J === 2)), 2), /Jolly da solo/);
});

test('Pescatore: un disco sul lago e niente piazzamento; il lago occupato conta nelle file', () => {
  const g = fresh();
  // Il vecchio Pescatore non è più nel mazzo: l'effetto resta nel motore e lo provo con una carta di prova.
  CARDS.prova_pescatore = { name: 'Prova pescatore', type: 'Speciale', icons: {}, coins: 0, cost: 0, supply: 0, effects: ['LAGO'], text: '' };
  const ids = give(g, 'prova_pescatore', icon(1, 1));
  playSpecial(g, ids[0]);
  assert.deepEqual(effectTargets(g), [2, 11, 12]);
  chooseTarget(g, 2);
  assert.deepEqual(g.board[2].stack, [0]);
  assert.throws(() => deploy(g, [ids[1]], 0), /non puoi piazzare/);
  for (const i of [0, 1, 3]) put(g, i, 0);
  assert.ok(winningShape(g.board, 0));
});

test('permanenti: effetto subito e a ogni tuo turno, restano sempre in gioco', () => {
  const g = fresh();
  g.players[0].deck = Array.from({ length: 8 }, () => ({ id: nextId++, key: icon(1, 1) }));
  const lib = keyWith((c) => c.permanent && c.effects.includes('PESCA1'));
  const ids = give(g, lib);
  playSpecial(g, ids[0]);
  assert.equal(g.players[0].table.length, 1);
  assert.equal(g.players[0].hand.length, 1);
  toPurchase(g); finishPurchase(g); endTurn(g);
  g.phase = 'end'; endTurn(g);
  assert.equal(g.players[0].hand.length, 6); // 5 + 1 della Biblioteca
  assert.equal(g.players[0].table.length, 1);
});

// La Reggia è uscita dal gioco nel mazzo v1.26: il motore conserva la regola, la prova usa direttamente la condizione.
test('tris con 7 oro: vale solo con almeno 7 oro a fine turno', () => {
  const g = fresh();
  g.t.winMods.push('WIN_TRIS7');
  for (const i of [5, 6, 7]) put(g, i, 0);
  g.players[0].oro = 6;
  g.phase = 'end'; endTurn(g);
  assert.equal(g.winner, null);
  const h = fresh();
  h.t.winMods.push('WIN_TRIS7');
  for (const i of [5, 6, 7]) put(h, i, 0);
  h.players[0].oro = 7;
  h.phase = 'end'; endTurn(h);
  assert.equal(h.winner, 0);
});

test('carte nuove: tuttofare, Esattore, effetto lago, icone Lago', () => {
  const g = fresh();
  put(g, 6, 0); put(g, 8, 1);
  playSpecial(g, give(g, keyFx('RINFORZA1'))[0]);
  assert.deepEqual(effectTargets(g), [6]);
  chooseTarget(g, 6);
  assert.deepEqual(g.board[6].stack, [0, 0]);
  playSpecial(g, give(g, keyFx('SPOSTA_OPP'))[0]);
  chooseTarget(g, 8);
  assert.ok(effectTargets(g).includes(7));
  chooseTarget(g, 7);
  assert.deepEqual(g.board[7].stack, [1]);
  assert.deepEqual(g.board[8].stack, []);
  // Barcaiolo: territori controllati vicini a un lago (laghi in C1, B3, C3).
  const h = fresh();
  h.players[0].deck = Array.from({ length: 8 }, () => ({ id: nextId++, key: icon(1, 1) }));
  put(h, 1, 0); put(h, 6, 0); put(h, 24, 0);
  // Nessuna carta lo usa più, ma l'effetto resta nel motore: lo provo con una carta di prova.
  CARDS.prova_lago = { name: 'Prova lago', type: 'Speciale', icons: {}, coins: 0, cost: 0, supply: 0, effects: ['DRAW_LAKE'], text: '' };
  const barca = 'prova_lago';
  playSpecial(h, give(h, barca)[0]);
  assert.equal(h.players[0].hand.length, 2);
  // Icone Lago: 1 icona su un lago vuoto; per coprire il disco dell'avversario ne servono 2.
  const barcaiolo = keyWith((c) => c.icons.L === 1);
  // Nel mazzo v1.13 non c'è più una carta con 2 icone Lago: per coprire servono due Barcaioli.
  const traghettatore = barcaiolo;
  const l = fresh();
  deploy(l, give(l, barcaiolo), 2);
  buildAction(l, 'place');
  assert.throws(() => buildAction(l, 'place'), /non è possibile/);
  finishBuild(l);
  assert.deepEqual(l.board[2].stack, [0]);
  const m = fresh();
  put(m, 11, 1); put(m, 12, 0);
  assert.throws(() => deploy(m, give(m, traghettatore), 12), /già tuo/);
  deploy(m, give(m, barcaiolo), 11);
  assert.equal(E.buildOptions(m)[0].enabled, false);
  const o = fresh();
  put(o, 11, 1);
  deploy(o, give(o, barcaiolo, barcaiolo), 11);
  buildAction(o, 'place');
  assert.deepEqual(o.board[11].stack, [1, 0]);
  const q = fresh();
  assert.throws(() => deploy(q, give(q, barcaiolo), 6), /Ogni carta/);
});

test('vittorie dei permanenti: tris, 4 collegati, 3 angoli', () => {
  const g = fresh();
  for (const i of [5, 6, 7]) put(g, i, 0);
  assert.equal(winningShape(g.board, 0), null);
  assert.ok(winningShape(g.board, 0, ['WIN_TRIS']));
  put(g, 10, 0);
  assert.ok(winningShape(g.board, 0, ['WIN_CONN4']));
  for (const i of [0, 4, 20]) put(g, i, 1);
  assert.equal(winningShape(g.board, 1, ['WIN_CORNERS']).reason, '3 angoli (Torri di confine)');
  const h = fresh();
  h.board[0].stack = Array(15).fill(0);
  assert.equal(winningShape(h.board, 0).reason, 'dischi finiti');
});

test('acquisti negli scarti, registro acquisti e rinnovo del mercato', () => {
  const g = fresh();
  give(g); toPurchase(g);
  g.coins = 99;
  const key = g.market[0];
  buy(g, key);
  assert.equal(g.players[0].discard.at(-1).key, key);
  assert.deepEqual(g.purchases.at(-1), { seat: g.current, first: g.current === g.first, key, turn: g.turn });
  const before = [...g.market];
  refreshMarket(g);
  assert.equal(g.market.length, 5);
  assert.deepEqual(g.marketDiscard.slice(-5), before);
});

test('doppio piazzamento: vincoli della carta', () => {
  const g = fresh();
  // Colono (v1.16): due territori qualsiasi, ma niente controllo della vittoria in questo turno.
  const ids = give(g, keyFx('PLACE_ANY'), icon(1, 1), icon(2, 1));
  playSpecial(g, ids[0]);
  assert.equal(g.t.skipWin, true);
  deploy(g, [ids[1]], 0); buildAction(g, 'place'); finishBuild(g);
  assert.ok(!secondPlacementOk(g, 0));
  assert.ok(secondPlacementOk(g, 6));
  deploy(g, [ids[2]], 6); buildAction(g, 'place'); finishBuild(g);
  assert.equal(topOf(g.board[6]), 0);
});

test('il turno dell’automa si registra passo per passo', () => {
  const g = newGame(() => 0.3, 'automa', GRID);
  g.current = 1;
  const frames = [];
  playAutomaTurn(g, (snap, label, keys) => frames.push({ snap, label, keys }));
  assert.ok(frames.length >= 1);
  assert.ok(frames.every((f) => typeof f.label === 'string' && Array.isArray(f.keys)));
  assert.ok(g.current === 0 || g.winner !== null);
});

test('partite automa contro automa arrivano alla fine senza errori', () => {
  for (let i = 0; i < 20; i += 1) {
    const game = newGame(Math.random, 'hotseat');
    let steps = 0;
    while (game.winner === null && steps < 300) { useBoard(game); playAutoTurn(game); steps += 1; }
    assert.notEqual(game.winner, null);
  }
});

test('plancia 4×4: tessere, file e angoli', () => {
  const s = newGame(seeded(7), 'hotseat', null, 4);
  assert.equal(s.grid.length, 16);
  assert.equal(s.board.length, 16);
  const count = (t) => s.grid.filter((x) => x === t).length;
  assert.deepEqual([1, 2, 3, 4, 0].map(count), [2, 3, 4, 5, 2]);
  assert.equal(E.LINES.length, 10);
  assert.deepEqual(E.CORNERS, [0, 3, 12, 15]);
  assert.equal(E.neighbors(5).sort((a, b) => a - b).join(), '1,4,6,9');
  assert.equal(E.coordOf(15), 'D4');
  assert.ok(E.isEdge(3) && !E.isEdge(5));
  // tornando a 5×5 tutto si ripristina
  newGame(seeded(1));
  assert.equal(E.LINES.length, 28);
  assert.deepEqual(E.CORNERS, [0, 4, 20, 24]);
});

test('plancia 4×4: partite automa contro automa finiscono', () => {
  for (let g = 0; g < 10; g += 1) {
    const s = newGame(seeded(100 + g), 'hotseat', null, 4);
    let guard = 0;
    while (s.winner === null && guard < 300) { useBoard(s); playAutoTurn(s); guard += 1; }
    assert.notEqual(s.winner, null, `partita ${g} senza vincitore`);
  }
});

const s0shuffle = (records) => records.some((r) => r.shufflesFirst + r.shufflesSecond > 0);
test('statistiche: record, riepilogo e CSV', async () => {
  const { simulateGame, summarize, toCSV } = await import('./stats.mjs');
  const records = [simulateGame(5, seeded(3)), simulateGame(4, seeded(4))].filter(Boolean);
  assert.equal(records.length, 2);
  assert.equal(records[1].size, 4);
  assert.ok(records.every((r) => r.rounds > 0 && r.reason && Array.isArray(r.purchases)));
  assert.ok(records.every((r) => Number.isInteger(r.shufflesFirst) && Number.isInteger(r.shufflesSecond)));
  assert.ok(s0shuffle(records));
  const s = summarize(records);
  assert.equal(s.n, 2);
  assert.equal(Object.values(s.reasons).reduce((a, b) => a + b, 0), 2);
  assert.equal(s.cards.reduce((a, c) => a + c.bought, 0), records.reduce((a, r) => a + r.purchases.length, 0));
  const csv = toCSV(records);
  assert.equal(csv.split('\r\n').length, 3);
  assert.ok(csv.startsWith('\ufeffdata;'));
});

test('Jolly: da solo non piazza; una carta Speciale con Jolly lo dà per il turno', () => {
  const g = fresh();
  const jolly = keyWith((c) => c.icons.J && Object.keys(c.icons).length === 1 && !c.effects.length && c.type !== 'Speciale');
  assert.throws(() => deploy(g, give(g, jolly), 6), /Jolly da solo/);
  const h = fresh();
  const ids = give(h, jolly, icon(2, 1));
  deploy(h, ids, 6);
  assert.equal(h.build.icons, 1 + CARDS[jolly].icons.J);
  const k = fresh();
  // Nessuna carta del mazzo v1.16 lo fa più, ma il motore lo gestisce: carta di prova.
  CARDS.prova_jolly = { name: 'Prova', type: 'Speciale', icons: { J: 1 }, coins: 1, cost: 0, supply: 0, effects: ['ORO1'], text: '' };
  const cercatore = 'prova_jolly';
  const before = k.players[0].oro;
  const [c, v] = give(k, cercatore, icon(2, 1));
  playSpecial(k, c);
  assert.equal(k.players[0].oro, before + 1);
  assert.equal(k.t.jolly, 1);
  deploy(k, [v], 6);
  assert.equal(k.build.icons, 2);
  assert.equal(k.t.jolly, 0);
});

test('Borghi: dischi neutrali fuori dai laghi, non si abbattono', () => {
  // Preparazione: da 0 a 4 Borghi, uno per terreno a partire dal più frequente; di base 2 (Campo e Foresta).
  const terrainsOf = (game) => game.board.map((c, i) => i).filter((i) => game.board[i].stack.includes(E.NEUTRAL)).map((i) => game.grid[i]).sort();
  assert.deepEqual(terrainsOf(newGame(seeded(5), 'hotseat', null, 5)), [3, 4]);
  assert.deepEqual(terrainsOf(newGame(seeded(5), 'hotseat', null, 5, { borghi: 0 })), []);
  assert.deepEqual(terrainsOf(newGame(seeded(5), 'hotseat', null, 5, { borghi: 1 })), [4]);
  assert.deepEqual(terrainsOf(newGame(seeded(5), 'hotseat', null, 5, { borghi: 3 })), [2, 3, 4]);
  assert.deepEqual(terrainsOf(newGame(seeded(6), 'hotseat', null, 4, { borghi: 4 })), [1, 2, 3, 4]);
  const g = newGame(seeded(5), 'hotseat', null, 5, { borghi: 4 });
  const cells = g.board.map((c, i) => i).filter((i) => g.board[i].stack.includes(E.NEUTRAL));
  assert.equal(cells.length, 4);
  assert.equal(g.borghi, 4);
  assert.ok(cells.every((i) => !E.isLake(i)));
  assert.equal(E.placeCost(g.board, cells[0]), 2);
  for (let t = 0; t < 400 && g.winner === null; t += 1) { useBoard(g); playAutoTurn(g); }
  assert.notEqual(g.winner, null);
});

test('carte terreno e carta Borgo del mercato v1.21', () => {
  const g = fresh();
  for (const i of [3, 4, 9]) put(g, i, 0);   // territori controllati dal giocatore 0
  const fattore = keyFx('ORO_FIELD');
  const campi = [3, 4, 9].filter((i) => E.terrainAt(i) === 4).length;
  const before = g.players[0].oro;
  playSpecial(g, give(g, fattore)[0]);
  assert.equal(g.players[0].oro, before + campi);
  // Tribuno (mazzo v1.21): Borgo dove vuoi, su un territorio vuoto o sopra un disco; mai sui laghi né sopra un altro Borgo.
  const h = fresh();
  put(h, 6, 1);
  put(h, 7, 0);
  playSpecial(h, give(h, keyFx('BORGO_ANY'))[0]);
  const targets = effectTargets(h);
  assert.ok(targets.includes(6) && targets.includes(7) && targets.includes(0) && !targets.includes(2));
  chooseTarget(h, 0);
  assert.deepEqual(h.board[0].stack, [E.NEUTRAL]);
  playSpecial(h, give(h, keyFx('BORGO_ANY'))[0]);
  assert.ok(!effectTargets(h).includes(0));
  chooseTarget(h, 6);
  assert.deepEqual(h.board[6].stack, [1, E.NEUTRAL]);
  assert.equal(topOf(h.board[6]), E.NEUTRAL);
});

test('Brigante: 1 Sabotatore per ogni Montagna che controlli', () => {
  const g = fresh();
  const mounts = g.board.map((c, i) => i).filter((i) => E.terrainAt(i) === 1).slice(0, 2);
  for (const i of mounts) put(g, i, 0);
  const other = g.players[1];
  const before = other.discard.length;
  playSpecial(g, give(g, keyFx('SABOTA_MOUNT'))[0]);
  assert.equal(other.discard.length, before + 2);
});

test('Scarta: dalla mano (e ripeschi) o dal mercato (e si riempie)', () => {
  CARDS.prova_scarta = { name: 'Prova scarta', type: 'Speciale', icons: {}, coins: 0, cost: 0, supply: 0, effects: ['SCARTA1'], text: '' };
  const g = fresh();
  const [s, v] = give(g, 'prova_scarta', icon(1, 1));
  const handBefore = g.players[0].hand.length;
  playSpecial(g, s);
  assert.equal(g.phase, 'effect');
  assert.ok(effectTargets(g).includes(v) && effectTargets(g).includes(-1));
  chooseTarget(g, v);
  assert.equal(g.players[0].hand.length, handBefore - 1);      // la carta speciale giocata e quella scartata escono, ne entra 1
  assert.ok(g.players[0].discard.some((c) => c.id === v));
  const h = fresh();
  const [s2] = give(h, 'prova_scarta');
  const first = h.market[0];
  playSpecial(h, s2);
  chooseTarget(h, -1);
  assert.equal(h.market.length, 5);
  assert.ok(h.marketDiscard.includes(first));
});

test('Predone: rimuove solo un disco solitario', () => {
  const g = fresh();
  put(g, 0, 1); put(g, 1, 1, 0);
  playSpecial(g, give(g, keyFx('ABBATTI_SOLO'))[0]);
  const t = effectTargets(g);
  assert.ok(t.includes(0) && !t.includes(1));
  chooseTarget(g, 0);
  assert.equal(g.board[0].stack.length, 0);
});

test('carte Vittoria: si comprano negli scarti, giocate dalla mano restano a tavola e valgono ogni turno', () => {
  const g = fresh();
  const trono = keyFx('WIN_TRIS');
  g.players[0].deck = Array.from({ length: 12 }, () => ({ id: nextId++, key: icon(1, 1) }));
  g.market[0] = trono; g.players[0].oro = 20;
  for (const i of [5, 6, 7]) put(g, i, 0);
  toPurchase(g); buy(g, trono); finishPurchase(g); endTurn(g);
  assert.equal(g.winner, null);                        // comprata ma non ancora giocata: non vale
  const h = fresh();
  h.players[0].deck = Array.from({ length: 12 }, () => ({ id: nextId++, key: icon(1, 1) }));
  playSpecial(h, give(h, trono)[0]);
  assert.equal(h.players[0].table.length, 1);
  toPurchase(h); finishPurchase(h); endTurn(h);
  h.phase = 'end'; endTurn(h);                         // torna il giocatore 0: vale ancora
  for (const i of [5, 6, 7]) put(h, i, 0);
  toPurchase(h); finishPurchase(h); endTurn(h);
  assert.equal(h.winner, 0);
  assert.match(h.endReason, /Palazzo reale/);
});

test('Zecca: vince solo con almeno 10 oro a fine turno', () => {
  for (const [oro, winner] of [[9, null], [10, 0]]) {
    const g = fresh();
    playSpecial(g, give(g, keyFx('WIN_GOLD'))[0]);
    g.players[0].oro = oro;
    g.phase = 'end'; endTurn(g);
    assert.equal(g.winner, winner);
  }
});

test('nuove condizioni di vittoria: laghi, Quattro Terre, Cittadella', () => {
  const g = fresh();
  for (const i of [2, 11, 12]) put(g, i, 0);
  assert.equal(winningShape(g.board, 0), null);
  assert.match(winningShape(g.board, 0, ['WIN_LAKES']).reason, /laghi/);
  const h = fresh();
  for (const i of [0, 1, 6, 15]) put(h, i, 1);  // 2 Montagne, 1 Collina, 1 Foresta: manca il Campo
  assert.equal(winningShape(h.board, 1, ['WIN_FOUR']), null);
  put(h, 13, 1);
  assert.match(winningShape(h.board, 1, ['WIN_FOUR']).reason, /Quattro Terre/);
  const k = fresh();
  put(k, 0, 0, 0, 0); put(k, 6, 1, 0, 0); put(k, 20, 0, 0);
  assert.equal(winningShape(k.board, 0, ['WIN_TOWERS']), null);
  put(k, 20, 0, 0, 0);
  assert.match(winningShape(k.board, 0, ['WIN_TOWERS']).reason, /Cittadella/);
});

test('Convento: a ogni turno si può eliminare 1 carta, o saltare', () => {
  const g = fresh();
  const convento = E.MARKET_KEYS.find((k) => CARDS[k].name === 'Convento');
  assert.ok(CARDS[convento].permanent && CARDS[convento].cost === 5);
  playSpecial(g, give(g, convento, icon(1, 1))[0]);
  assert.equal(g.phase, 'effect');
  chooseTarget(g, effectTargets(g)[0]);
  assert.equal(g.players[0].trashed.length, 1);
  assert.equal(g.phase, 'actions');
  toPurchase(g); finishPurchase(g); endTurn(g);
  g.phase = 'end'; endTurn(g);
  assert.equal(g.current, 0);
  assert.equal(g.effect.kind, 'ELIMINA');
  E.skipEffect(g);
  assert.equal(g.phase, 'actions');
});

test('Incendiario: un edificio avversario va negli scarti del proprietario; senza edifici non fa nulla', () => {
  const g = fresh();
  const palazzo = { id: nextId++, key: keyFx('WIN_TRIS') };
  g.players[1].table.push(palazzo);
  playSpecial(g, give(g, keyFx('SMONTA'))[0]);
  assert.deepEqual(effectTargets(g), [palazzo.id]);
  chooseTarget(g, palazzo.id);
  assert.equal(g.players[1].table.length, 0);
  assert.ok(g.players[1].discard.includes(palazzo));
  const h = fresh();
  playSpecial(h, give(h, keyFx('SMONTA'))[0]);
  assert.equal(h.phase, 'actions');
});

test('lago: Pescatore più Jolly copre il disco avversario; il Jolly da solo no', () => {
  const pesc = keyWith((c) => c.icons.L === 1), jolly = keyWith((c) => c.icons.J === 1 && !c.icons.L);
  const g = fresh();
  put(g, 2, 1);
  deploy(g, give(g, pesc, jolly), 2);
  buildAction(g, 'place');
  assert.deepEqual(g.board[2].stack, [1, 0]);
  const h = fresh();
  assert.throws(() => deploy(h, give(h, jolly), 2), /Jolly da solo/);
  const k = fresh();
  assert.throws(() => deploy(k, give(k, pesc, icon(1, 1)), 2), /icone Lago/);
});

test('Mulattiere ed Esattore spostano anche sul lago', () => {
  const g = fresh();
  put(g, 1, 0);
  playSpecial(g, give(g, keyFx('SPOSTA'))[0]);
  chooseTarget(g, 1);
  assert.ok(effectTargets(g).includes(2));
  chooseTarget(g, 2);
  assert.deepEqual([g.board[1].stack, g.board[2].stack], [[], [0]]);
  const h = fresh();
  put(h, 13, 1); put(h, 12, 1);
  playSpecial(h, give(h, keyFx('SPOSTA_OPP'))[0]);
  chooseTarget(h, 13);
  assert.ok(!effectTargets(h).includes(12)); // lago già dell'avversario
  h.board[12].stack = [];
  assert.ok(effectTargets(h).includes(12));
  chooseTarget(h, 12);
  assert.deepEqual(h.board[12].stack, [1]);
});

test('Sobillatore: toglie anche un Borgo; il Predone no', () => {
  const g = fresh();
  g.board.forEach((cell) => { cell.stack = []; });
  g.board[0].stack = [E.NEUTRAL];
  g.board[6].stack = [1, E.NEUTRAL];
  playSpecial(g, give(g, keyFx('ABBATTI'))[0]);
  assert.deepEqual(effectTargets(g).sort((a, b) => a - b), [0, 6]);
  chooseTarget(g, 6);
  assert.deepEqual(g.board[6].stack, [1]);
  assert.match(JSON.stringify(g.log[0]), /rimuove il Borgo/);
  playSpecial(g, give(g, keyFx('ABBATTI'))[0]);
  chooseTarget(g, 0);
  assert.deepEqual(g.board[0].stack, []);
  const h = fresh();
  h.board.forEach((cell) => { cell.stack = []; });
  h.board[0].stack = [E.NEUTRAL]; put(h, 7, 1);
  playSpecial(h, give(h, keyFx('ABBATTI_SOLO'))[0]);
  assert.deepEqual(effectTargets(h), [7]);
});
