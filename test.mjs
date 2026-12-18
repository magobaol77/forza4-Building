import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, STARTER_DECKS, LINES, START_ORO, newGame, topOf, reserveLeft, deploy, buildAction, buildOptions, finishBuild, playSpecial,
  effectTargets, chooseTarget, toPurchase, buy, refreshMarket, finishPurchase, endTurn, winningShape, secondPlacementOk } from './engine.mjs';
import { playAutoTurn, playAutomaTurn } from './ai.mjs';

const keyWith = (test) => Object.keys(CARDS).find((key) => test(CARDS[key]));
const keyFor = (name) => keyWith((c) => c.name === name);
const keyFx = (code) => keyWith((c) => c.effects.includes(code));
let nextId = 5000;
const give = (game, ...keys) => {
  const cards = keys.map((key) => ({ id: nextId++, key }));
  game.players[game.current].hand = cards;
  return cards.map((c) => c.id);
};
const icon = (terrain, n = 1) => keyWith((c) => c.type === 'Icone' && !c.effects.length && Object.keys(c.icons).length === 1 && c.icons[terrain] === n);
const fresh = () => { const g = newGame(() => 0.1); g.current = 0; g.first = 0; return g; };
const put = (game, index, ...owners) => { game.board[index].stack = owners; };

test('mazzi iniziali asimmetrici, oro e mano iniziale', () => {
  const g = newGame(() => 0.4);
  assert.equal(LINES.length, 28);
  for (const [index, player] of g.players.entries()) {
    const side = index === g.first ? 0 : 1;
    assert.equal(player.deckSide, side);
    assert.equal(player.hand.length + player.deck.length, 10);
    assert.equal(player.hand.length, side === 0 ? 4 : 5);
    assert.equal(player.oro, START_ORO[side]);
  }
  assert.deepEqual(START_ORO, [0, 2]);
  assert.ok(STARTER_DECKS[0].some((k) => CARDS[k].effects.includes('DRAW_HILL')));
  assert.ok(STARTER_DECKS[1].some((k) => CARDS[k].effects.includes('ORO_FOREST')));
  assert.ok(!g.market.concat(g.marketDeck).some((k) => CARDS[k].effects.some((e) => e.startsWith('DRAW_'))));
});

test('costo crescente: 1+2 per due dischi, poi 3 per il terzo', () => {
  const g = fresh();
  deploy(g, give(g, icon(2, 2), icon(2, 1)), 6); // B2 Collina, 3 icone
  buildAction(g, 'place'); buildAction(g, 'place');
  assert.deepEqual(g.board[6].stack, [0, 0]);
  assert.equal(g.build.icons, 0);
  assert.throws(() => buildAction(g, 'place'), /non è possibile/);
  finishBuild(g);
  assert.throws(() => deploy(g, give(g, icon(2, 1)), 6), /già piazzato/);
  assert.equal(reserveLeft(g.board, 0), 13);
});

test('lago: un solo disco, 3 Jolly', () => {
  const g = fresh();
  const jolly = keyWith((c) => c.icons.J && !c.effects.length);
  assert.throws(() => deploy(g, give(g, icon(2, 1)), 2), /Jolly/);
  deploy(g, give(g, jolly, jolly, jolly), 2); // C1 lago
  buildAction(g, 'place');
  assert.deepEqual(g.board[2].stack, [0]);
  assert.ok(!buildOptions(g).find((o) => o.kind === 'place').enabled);
});

test('Guerra: rimuovi il disco in cima pagando l’altezza, poi piazza', () => {
  const g = fresh();
  put(g, 6, 0, 1); // B2: sotto mio, sopra avversario
  const war = keyWith((c) => c.effects.includes('GUERRA') && c.icons[2]);
  deploy(g, give(g, war, icon(2, 2), icon(2, 2)), 6);
  const icons = g.build.icons;
  buildAction(g, 'remove');
  assert.deepEqual(g.board[6].stack, [0]);
  assert.equal(topOf(g.board[6]), 0);
  assert.equal(g.build.icons, icons - 2);
  buildAction(g, 'place');
  assert.deepEqual(g.board[6].stack, [0, 0]);
  assert.equal(reserveLeft(g.board, 1), 15);
});

test('acquisti: in cima al mazzo; Guerra imminente e Vittoria negli scarti; rinnovo del mercato', () => {
  const g = fresh();
  give(g); toPurchase(g);
  g.coins = 99;
  const normal = icon(3, 2);
  const imm = keyFx('GUERRA_IMM');
  const win = keyFx('WIN_EDGE');
  g.market = [normal, imm, win, ...g.market.slice(3)];
  buy(g, normal);
  assert.equal(g.players[0].deck.at(-1).key, normal);
  buy(g, imm); buy(g, win);
  assert.deepEqual(g.players[0].discard.map((c) => c.key), [imm, win]);
  const before = [...g.market];
  refreshMarket(g);
  assert.equal(g.market.length, 5);
  assert.deepEqual(g.marketDiscard.slice(-5), before);
  finishPurchase(g);
  assert.equal(g.players[0].oro, 0);
});

test('vittorie: quattro in fila, tris con carta Vittoria, catena tra bordi, dischi finiti', () => {
  const g = fresh();
  for (const i of [5, 6, 7, 8]) put(g, i, 0);
  assert.ok(winningShape(g.board, 0));
  put(g, 8, 1);
  assert.equal(winningShape(g.board, 0), null);
  assert.ok(winningShape(g.board, 0, ['WIN_HILL'])); // A2-B2-C2 contiene B2 Collina
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8]) put(g, i);
  for (const i of [1, 6, 11, 16, 21]) put(g, i, 0); // colonna B, attraverso il lago B3
  assert.ok(winningShape(g.board, 0, ['WIN_EDGE']));
  const h = fresh();
  h.board[0].stack = Array(15).fill(0);
  assert.equal(winningShape(h.board, 0).reason, 'dischi finiti');
});

test('la vittoria si controlla a fine turno', () => {
  const g = fresh();
  for (const i of [5, 6, 7]) put(g, i, 0);
  deploy(g, give(g, icon(4, 1)), 8);
  buildAction(g, 'place'); finishBuild(g);
  assert.equal(g.winner, null);
  toPurchase(g); finishPurchase(g); endTurn(g);
  assert.equal(g.winner, 0);
});

test('doppio piazzamento: vincoli della carta', () => {
  const g = fresh();
  const ids = give(g, keyFx('PLACE_MONT'), icon(1, 1), icon(1, 1));
  playSpecial(g, ids[0]);
  deploy(g, [ids[1]], 0); buildAction(g, 'place'); finishBuild(g);
  assert.ok(!secondPlacementOk(g, 6));
  assert.ok(secondPlacementOk(g, 3));
  deploy(g, [ids[2]], 3); buildAction(g, 'place'); finishBuild(g);
  assert.equal(topOf(g.board[3]), 0);
  const d = fresh();
  const dd = give(d, keyFx('PLACE_DIFF'));
  playSpecial(d, dd[0]);
  for (const i of [5, 6, 7, 8]) put(d, i, 0);
  d.phase = 'end';
  endTurn(d);
  assert.equal(d.winner, null);
});

test('Scambia e Ribalta vietano il piazzamento; Abbatti e Sposta', () => {
  const g = fresh();
  put(g, 6, 0, 1);
  const ids = give(g, keyFx('SCAMBIA'), keyFx('ABBATTI'), keyFx('SPOSTA'), icon(2, 1));
  playSpecial(g, ids[0]);
  chooseTarget(g, 6);
  assert.deepEqual(g.board[6].stack, [1, 0]);
  assert.throws(() => deploy(g, [ids[3]], 6), /non puoi piazzare/);
  playSpecial(g, ids[1]);
  chooseTarget(g, 6);
  assert.deepEqual(g.board[6].stack, [1]);
  put(g, 6, 0);
  playSpecial(g, ids[2]);
  chooseTarget(g, 6);
  assert.ok(effectTargets(g).includes(1));
  chooseTarget(g, 1);
  assert.deepEqual(g.board[1].stack, [0]);
  assert.deepEqual(g.board[6].stack, []);
  const h = fresh();
  const hid = give(h, icon(2, 1), keyFx('RIBALTA'));
  deploy(h, [hid[0]], 6); buildAction(h, 'place'); finishBuild(h);
  assert.throws(() => playSpecial(h, hid[1]), /già piazzato/);
});

test('Speciali: pesca per territorio, Jolly, Sabota in cima, Mano a 6, Rendita', () => {
  const g = fresh();
  put(g, 6, 0); put(g, 10, 0); // due Colline
  g.players[0].deck = Array.from({ length: 6 }, () => ({ id: nextId++, key: icon(1, 1) }));
  const ids = give(g, keyFx('DRAW_HILL'), keyFx('JOLLY4'), keyFx('SABOTA_TOP2'), keyFx('MANO6'), keyFx('RENDITA'));
  playSpecial(g, ids[0]);
  assert.equal(g.players[0].hand.length, 6);
  playSpecial(g, ids[1]);
  assert.equal(g.t.conv[4], 1);
  playSpecial(g, ids[2]);
  assert.equal(CARDS[g.players[1].deck.at(-1).key].type, 'Sabotatore');
  playSpecial(g, ids[3]); playSpecial(g, ids[4]);
  assert.equal(g.players[0].aside.length, 2);
  assert.equal(g.players[0].handSize, 6);
  const field = give(g, icon(4, 1))[0];
  deploy(g, [field], 0); // Campo usato come Jolly su una Montagna
  assert.equal(g.build.icons, 1);
  buildAction(g, 'place'); finishBuild(g);
  toPurchase(g); finishPurchase(g); endTurn(g);
  g.phase = 'end'; endTurn(g);
  assert.equal(g.players[0].hand.length, 6);
  assert.ok(g.log.some((l) => l.includes('rendita')));
});

test('partite automa contro automa arrivano alla fine senza errori', () => {
  for (let i = 0; i < 20; i += 1) {
    const game = newGame(Math.random, 'hotseat');
    let steps = 0;
    while (game.winner === null && steps < 300) { playAutoTurn(game); steps += 1; }
    assert.notEqual(game.winner, null);
  }
  const game = newGame(() => 0.4, 'automa');
  game.current = 1;
  playAutomaTurn(game);
  assert.ok(game.current === 0 || game.winner !== null);
});
