import test from 'node:test';
import assert from 'node:assert/strict';
import { GRID, LINES, CARDS, MARKET_KEYS, OBJECTIVES, START_ORO, lineCounts, newGame, controller, emptyCell, reserveLeft, deploy, buildAction, buildOptions, finishBuild, playSpecial, effectTargets, chooseTarget, skipEffect, toPurchase, spendCards, buy, finishPurchase, endTurn, claimableObjectives } from './engine.mjs';
import { playAutoTurn, playAutomaTurn } from './ai.mjs';

const keyFor = (name) => Object.keys(CARDS).find((key) => CARDS[key].name === name);
const give = (game, ...names) => {
  game.players[game.current].hand = names.map((name, index) => ({ id: 1000 + index, key: keyFor(name) }));
  return names.map((_, index) => 1000 + index);
};
const turn = (game, player) => { game.current = player; game.phase = 'actions'; game.deployed = false; game.pending = []; game.effect = null; };
const cell = (col0 = 0, col1 = 0, vil0 = 0, vil1 = 0, city = null) => ({ col: [col0, col1], vil: [vil0, vil1], city });

test('mappa, mercato, mazzi iniziali e compensazione', () => {
  assert.equal(LINES.length, 14);
  assert.deepEqual(lineCounts(), GRID.flat());
  const game = newGame(() => 0.4);
  assert.equal(MARKET_KEYS.length, 37);
  assert.equal(game.market.length + game.marketDeck.length, 43);
  assert.equal(game.junkPile, 12);
  assert.deepEqual(CARDS.s01.icons, { 1: 1 }); // Pastore: 1 sola Montagna
  assert.equal(game.objectives.open.length, 3);
  for (const [index, player] of game.players.entries()) {
    assert.equal(player.hand.length + player.deck.length, 10);
    assert.equal(player.hand.length, index === game.first ? 4 : 5);
    assert.equal(player.oro, index === game.first ? START_ORO[0] : START_ORO[1]);
  }
});

test('regole di controllo', () => {
  assert.equal(controller(cell(1, 0)), 0);
  assert.equal(controller(cell(4, 1)), null);
  assert.equal(controller(cell(0, 3, 1, 0)), 0);
  assert.equal(controller(cell(2, 0, 1, 1)), null);
  assert.equal(controller(cell(0, 0, 0, 0, 1)), 1);
  assert.equal(controller(emptyCell()), null);
});

test('schieramento: coloni, villaggio e città con più turni', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  deploy(game, give(game, 'Boscaiolo', 'Taglialegna'), 5); // A2 Foresta, 3 icone
  buildAction(game, 'col'); buildAction(game, 'col'); buildAction(game, 'vil');
  assert.deepEqual(game.board[5], cell(0, 0, 1, 0));
  assert.throws(() => buildAction(game, 'col'), /non è possibile/);
  finishBuild(game);
  game.board[5].col[1] = 3; // l’avversario contesta con coloni: il villaggio vince
  assert.equal(controller(game.board[5]), 0);
  turn(game, 0);
  deploy(game, give(game, 'Boscaiolo', 'Boscaiolo'), 5); // 4 icone
  buildAction(game, 'col'); buildAction(game, 'col'); buildAction(game, 'col');
  assert.ok(buildOptions(game).find((o) => o.kind === 'city').enabled);
  buildAction(game, 'city');
  assert.deepEqual(game.board[5], cell(0, 0, 0, 0, 0));
  assert.equal(reserveLeft(game.board, 1, 'col'), 15);
  finishBuild(game);
  turn(game, 1);
  assert.throws(() => deploy(game, give(game, 'Taglialegna'), 5), /chiusa/);
});

test('carte a due terreni e Jolly valgono solo per la casella scelta', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  assert.throws(() => deploy(game, give(game, 'Vasaio'), 0), /icona Montagna/);
  turn(game, 0); deploy(game, give(game, 'Viandante', 'Capraio'), 0);
  assert.equal(game.build.icons, 2);
});

test('fila di quattro con caselle contese non vince, poi vince', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  for (const i of [5, 6, 7]) game.board[i] = cell(1, 0);
  game.board[8] = cell(1, 1);
  deploy(game, give(game, 'Contadino'), 9);
  buildAction(game, 'col');
  assert.equal(game.winner, null);
  game.board[8] = cell(2, 1);
  finishBuild(game); turn(game, 0);
  deploy(game, give(game, 'Contadino'), 8);
  assert.equal(game.build.icons, 1);
  buildAction(game, 'vil');
  assert.equal(game.winner, 0);
  assert.equal(game.phase, 'finished');
});

test('effetti sulla plancia: Rimuovi, Assedio, Muovi', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  game.board[6] = cell(0, 2); game.board[24] = cell(0, 1);
  deploy(game, give(game, 'Brigante'), 7);
  buildAction(game, 'col'); finishBuild(game);
  assert.equal(game.phase, 'effect');
  assert.deepEqual(effectTargets(game), [6, 24]); // ovunque sulla plancia
  chooseTarget(game, 24);
  assert.equal(game.board[24].col[1], 0);
  turn(game, 0);
  game.board[8] = cell(0, 0, 0, 1);
  deploy(game, give(game, 'Capitano di ventura'), 9);
  buildAction(game, 'col'); finishBuild(game);
  chooseTarget(game, 8);
  assert.deepEqual(game.board[8], cell(0, 1, 0, 0));
  turn(game, 0);
  game.board[13] = cell(2, 0); game.board[19] = cell(1, 0);
  deploy(game, give(game, 'Carrettiere'), 14); // E3 Collina: Muovi 2
  buildAction(game, 'col'); finishBuild(game);
  chooseTarget(game, 13); chooseTarget(game, 14);
  chooseTarget(game, 13); chooseTarget(game, 14);
  assert.equal(game.board[14].col[0], 3);
  assert.equal(game.board[13].col[0], 0);
  assert.equal(game.phase, 'actions');
});

test('Speciali: Sabotaggio, Manovra con Ricambio, Insediamento, Tributo, Sfoltimento, Tesoriere', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  game.board[24] = cell(0, 1); game.board[0] = cell(1, 0); game.board[1] = cell(0, 0, 1, 0);
  const ids = give(game, 'Bracconiere', 'Traghettatore', 'Levatrice', 'Esattore', 'Notaio', 'Cambiavalute', 'Contadino');
  playSpecial(game, ids[0]); chooseTarget(game, 24);
  assert.equal(game.board[24].col[1], 0);
  playSpecial(game, ids[1]); chooseTarget(game, 0); chooseTarget(game, 1);
  assert.equal(game.board[1].col[0], 1);
  assert.equal(game.effect.kind, 'RICAMBIO');
  const before = game.market[0];
  chooseTarget(game, 'm0');
  assert.ok(game.marketDiscard.includes(before));
  assert.equal(game.market.length, 5);
  playSpecial(game, ids[2]);
  chooseTarget(game, 1); chooseTarget(game, 1);
  assert.equal(game.board[1].col[0], 3);
  playSpecial(game, ids[3]);
  assert.equal(game.coins, 1);
  playSpecial(game, ids[4]); chooseTarget(game, ids[6]);
  assert.equal(game.players[0].trashed.length, 1);
  const oro = game.players[0].oro;
  playSpecial(game, ids[5]);
  assert.equal(game.players[0].oro, oro + 2);
});

test('Ricambio sulla mano: scarta e pesca', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  const ids = give(game, 'Messaggero', 'Contadino');
  playSpecial(game, ids[0]); // Pesca 1 poi Ricambio
  assert.equal(game.players[0].hand.length, 2);
  chooseTarget(game, ids[1]);
  assert.equal(game.players[0].hand.length, 2);
  assert.ok(game.players[0].discard.some((c) => c.id === ids[1]));
});

test('l’oro si conserva e si spende dopo le monete', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  game.players[0].oro = 3;
  const ids = give(game, 'Pastore');
  toPurchase(game); spendCards(game, ids);
  const key = game.market.find((k) => CARDS[k].cost === 3) || game.market[0];
  game.market[0] = key; const cost = CARDS[key].cost;
  buy(game, key);
  assert.equal(game.coins, 0);
  assert.equal(game.players[0].oro, 3 - Math.max(0, cost - 1));
  finishPurchase(game); endTurn(game);
  assert.equal(game.players[0].oro, 3 - Math.max(0, cost - 1));
});

test('acquisti multipli in cima al mazzo e mercato esaurito', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  game.players[0].oro = 0;
  const ids = give(game, 'Mietitore', 'Cantastorie', 'Pastore');
  toPurchase(game); spendCards(game, ids);
  assert.equal(game.coins, 7);
  const cheap = game.market.filter((key) => CARDS[key].cost <= 4).slice(0, 2);
  for (const key of cheap) buy(game, key);
  assert.equal(game.players[0].deck.at(-1).key, cheap.at(-1));
  game.marketDeck = [];
  const next = game.market.find((key) => CARDS[key].cost <= game.coins) || game.market[0];
  game.coins = 99; buy(game, next);
  assert.equal(game.marketExhausted, true);
  finishPurchase(game); endTurn(game);
  assert.equal(game.phase, 'finished');
  assert.equal(game.endReason, 'mercato esaurito');
});

test('obiettivi: reclamo e premio nel turno successivo', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  game.objectives.open = [1, 4, 5];
  for (const i of [5, 6, 0]) game.board[i] = cell(1, 0); // A2, B2 e A1: forma a L
  game.phase = 'end';
  assert.deepEqual(claimableObjectives(game), [1]);
  endTurn(game, 1);
  assert.equal(game.players[0].claimed[0], 1);
  assert.equal(game.objectives.open.length, 3);
  game.phase = 'purchase'; finishPurchase(game); endTurn(game);
  assert.equal(game.current, 0);
  assert.equal(game.players[0].bonus.jolly, 1);
  deploy(game, [], 3);
  assert.equal(game.build.icons, 1);
  assert.equal(OBJECTIVES.length, 10);
});

test('partite automa contro automa arrivano alla fine senza errori', () => {
  for (let g = 0; g < 15; g += 1) {
    const game = newGame(Math.random, 'hotseat');
    let steps = 0;
    while (game.winner === null && steps < 300) { playAutoTurn(game); steps += 1; }
    assert.notEqual(game.winner, null);
  }
  const game = newGame(() => 0.4, 'automa');
  game.current = 1; turn(game, 1);
  playAutomaTurn(game);
  assert.ok(game.current === 0 || game.winner !== null);
});

test('acquisti: la mano si spende da sola, effetti sotto e oro se non compri', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  game.players[0].oro = 0;
  game.board[3] = cell(1, 0);
  give(game, 'Castagnaro', 'Contadino', 'Vignaiolo');
  toPurchase(game);
  assert.equal(game.players[0].hand.length, 0);
  assert.equal(game.coins, 2);
  assert.equal(game.phase, 'effect');
  assert.equal(game.effect.kind, 'RINFORZA');
  chooseTarget(game, 3);
  assert.equal(game.board[3].col[0], 2);
  assert.equal(game.phase, 'purchase');
  finishPurchase(game);
  assert.equal(game.players[0].oro, 1);
});

test('Sabota mette Sabotatori negli scarti dell’avversario', () => {
  const game = newGame(() => 0.4); turn(game, 0);
  const ids = give(game, 'Spia');
  playSpecial(game, ids[0]);
  const junk = game.players[1].discard.filter((c) => CARDS[c.key].type === 'Sabotatore');
  assert.equal(junk.length, 2);
  assert.equal(game.junkPile, 10);
});
