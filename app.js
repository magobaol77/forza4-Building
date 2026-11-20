// Generato da build.mjs: non modificare a mano.
// Generato da sync_cards.py a partire da Mazzo di prova v1.5.xlsx.
const MARKET_CARDS = {
 "m01": {
  "name": "Spaccapietre",
  "type": "Icone",
  "icons": {
   "1": 3
  },
  "coins": 1,
  "cost": 1,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "m02": {
  "name": "Vasaio",
  "type": "Icone",
  "icons": {
   "2": 2
  },
  "coins": 0,
  "cost": 3,
  "supply": 2,
  "effects": [],
  "bottom": [
   "ELIMINA1"
  ],
  "power": ""
 },
 "m03": {
  "name": "Boscaiolo",
  "type": "Icone",
  "icons": {
   "3": 2
  },
  "coins": 2,
  "cost": 3,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "m04": {
  "name": "Mietitore",
  "type": "Icone",
  "icons": {
   "4": 2
  },
  "coins": 3,
  "cost": 4,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "m05": {
  "name": "Casaro",
  "type": "Icone",
  "icons": {
   "1": 2,
   "2": 1
  },
  "coins": 0,
  "cost": 1,
  "supply": 2,
  "effects": [],
  "bottom": [
   "MUOVI1"
  ],
  "power": ""
 },
 "m06": {
  "name": "Cacciatore",
  "type": "Icone",
  "icons": {
   "1": 2,
   "3": 1
  },
  "coins": 1,
  "cost": 1,
  "supply": 1,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "m07": {
  "name": "Mandriano",
  "type": "Icone",
  "icons": {
   "1": 1,
   "4": 1
  },
  "coins": 2,
  "cost": 2,
  "supply": 1,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "m08": {
  "name": "Castagnaro",
  "type": "Icone",
  "icons": {
   "2": 1,
   "3": 1
  },
  "coins": 0,
  "cost": 1,
  "supply": 1,
  "effects": [],
  "bottom": [
   "RINFORZA1"
  ],
  "power": ""
 },
 "m09": {
  "name": "Viandante",
  "type": "Icone",
  "icons": {
   "J": 1
  },
  "coins": 1,
  "cost": 2,
  "supply": 1,
  "effects": [],
  "bottom": [
   "RICAMBIO"
  ],
  "power": ""
 },
 "m10": {
  "name": "Ambulante",
  "type": "Icone",
  "icons": {
   "2": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "PESCA1"
  ],
  "bottom": [],
  "power": "Pesca 1 carta."
 },
 "m11": {
  "name": "Erborista",
  "type": "Icone",
  "icons": {
   "3": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "PESCA1"
  ],
  "bottom": [],
  "power": "Pesca 1 carta."
 },
 "m12": {
  "name": "Guida alpina",
  "type": "Icone",
  "icons": {
   "1": 3,
   "2": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "PESCA1"
  ],
  "bottom": [],
  "power": "Pesca 1 carta."
 },
 "m13": {
  "name": "Raccoglitrice",
  "type": "Icone",
  "icons": {
   "2": 1,
   "3": 2
  },
  "coins": 3,
  "cost": 6,
  "supply": 1,
  "effects": [
   "PESCA1"
  ],
  "bottom": [],
  "power": "Pesca 1 carta."
 },
 "m14": {
  "name": "Pellegrino",
  "type": "Icone",
  "icons": {
   "1": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 6,
  "supply": 1,
  "effects": [
   "PESCA1",
   "RICAMBIO"
  ],
  "bottom": [],
  "power": "Pesca 1 carta. Scarta 1 carta dalla mano e pesca 1, oppure scarta 1 carta scoperta del mercato."
 },
 "m15": {
  "name": "Mondina",
  "type": "Icone",
  "icons": {
   "3": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "ELIMINA1"
  ],
  "bottom": [],
  "power": "Elimina dal gioco 1 carta dalla tua mano o dai tuoi scarti."
 },
 "m16": {
  "name": "Carbonaio",
  "type": "Icone",
  "icons": {
   "3": 2
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "ELIMINA1"
  ],
  "bottom": [],
  "power": "Elimina dal gioco 1 carta dalla tua mano o dai tuoi scarti."
 },
 "m17": {
  "name": "Carrettiere",
  "type": "Icone",
  "icons": {
   "2": 1,
   "4": 1
  },
  "coins": 2,
  "cost": 3,
  "supply": 1,
  "effects": [
   "MUOVI2"
  ],
  "bottom": [],
  "power": "Sposta fino a 2 tuoi coloni, ciascuno in una casella adiacente dove hai già un tuo pezzo."
 },
 "m18": {
  "name": "Contrabbandiere",
  "type": "Icone",
  "icons": {
   "1": 2,
   "3": 1
  },
  "coins": 2,
  "cost": 3,
  "supply": 1,
  "effects": [
   "MUOVI2"
  ],
  "bottom": [],
  "power": "Sposta fino a 2 tuoi coloni, ciascuno in una casella adiacente dove hai già un tuo pezzo."
 },
 "m19": {
  "name": "Capomastro",
  "type": "Icone",
  "icons": {
   "1": 1,
   "4": 1
  },
  "coins": 2,
  "cost": 3,
  "supply": 1,
  "effects": [
   "FONDAZIONE"
  ],
  "bottom": [],
  "power": "In questo schieramento, la conversione di 2 coloni in villaggio non costa icone."
 },
 "m20": {
  "name": "Brigante",
  "type": "Icone",
  "icons": {
   "2": 2,
   "3": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "RIMUOVI1",
   "SABOTA1"
  ],
  "bottom": [],
  "power": "Rimuovi 1 colono avversario. Metti 1 carta Sabotatore negli scarti dell’avversario."
 },
 "m21": {
  "name": "Predone",
  "type": "Icone",
  "icons": {
   "2": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "RIMUOVI1",
   "SABOTA1"
  ],
  "bottom": [],
  "power": "Rimuovi 1 colono avversario. Metti 1 carta Sabotatore negli scarti dell’avversario."
 },
 "m22": {
  "name": "Lanzichenecchi",
  "type": "Icone",
  "icons": {
   "3": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 5,
  "supply": 1,
  "effects": [
   "RIMUOVI2"
  ],
  "bottom": [],
  "power": "Rimuovi fino a 2 coloni avversari."
 },
 "m23": {
  "name": "Capitano di ventura",
  "type": "Icone",
  "icons": {
   "3": 1,
   "4": 1
  },
  "coins": 3,
  "cost": 6,
  "supply": 1,
  "effects": [
   "ASSEDIO"
  ],
  "bottom": [],
  "power": "Sostituisci un villaggio avversario con 1 suo colono."
 },
 "m24": {
  "name": "Orafo",
  "type": "Icone",
  "icons": {
   "2": 1
  },
  "coins": 2,
  "cost": 2,
  "supply": 1,
  "effects": [
   "ORO1"
  ],
  "bottom": [],
  "power": "Prendi 1 oro."
 },
 "m25": {
  "name": "Rigattiere",
  "type": "Icone",
  "icons": {
   "1": 1,
   "2": 1
  },
  "coins": 1,
  "cost": 1,
  "supply": 1,
  "effects": [
   "RICAMBIO"
  ],
  "bottom": [],
  "power": "Scarta 1 carta dalla mano e pesca 1, oppure scarta 1 carta scoperta del mercato."
 },
 "m26": {
  "name": "Dissodatore",
  "type": "Icone",
  "icons": {
   "2": 1,
   "3": 1
  },
  "coins": 2,
  "cost": 3,
  "supply": 1,
  "effects": [
   "RINFORZA1"
  ],
  "bottom": [],
  "power": "Piazza 1 colono gratis in una casella dove hai già un tuo pezzo."
 },
 "m27": {
  "name": "Messaggero",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 3,
  "supply": 2,
  "effects": [
   "PESCA1",
   "RICAMBIO"
  ],
  "bottom": [],
  "power": "Pesca 1 carta. Scarta 1 carta dalla mano e pesca 1, oppure scarta 1 carta scoperta del mercato."
 },
 "m28": {
  "name": "Cantastorie",
  "type": "Speciale",
  "icons": {},
  "coins": 3,
  "cost": 6,
  "supply": 1,
  "effects": [
   "PESCA2"
  ],
  "bottom": [],
  "power": "Pesca 2 carte."
 },
 "m29": {
  "name": "Notaio",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 2,
  "supply": 1,
  "effects": [
   "ELIMINA1"
  ],
  "bottom": [],
  "power": "Elimina dal gioco 1 carta dalla tua mano o dai tuoi scarti."
 },
 "m30": {
  "name": "Traghettatore",
  "type": "Speciale",
  "icons": {},
  "coins": 1,
  "cost": 1,
  "supply": 1,
  "effects": [
   "MUOVI1",
   "RICAMBIO"
  ],
  "bottom": [],
  "power": "Sposta 1 tuo colono in una casella adiacente dove hai già un tuo pezzo. Scarta 1 carta dalla mano e pesca 1, oppure scarta 1 carta scoperta del mercato."
 },
 "m31": {
  "name": "Bracconiere",
  "type": "Speciale",
  "icons": {},
  "coins": 1,
  "cost": 1,
  "supply": 1,
  "effects": [
   "RIMUOVI1"
  ],
  "bottom": [],
  "power": "Rimuovi 1 colono avversario."
 },
 "m32": {
  "name": "Cartografo",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 2,
  "supply": 1,
  "effects": [
   "CARTOGRAFO"
  ],
  "bottom": [],
  "power": "Guarda le prime 3 carte del tuo mazzo: mettine 1 in mano, le altre tornano in cima."
 },
 "m33": {
  "name": "Esattore",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 3,
  "supply": 1,
  "effects": [
   "TRIBUTO"
  ],
  "bottom": [],
  "power": "+1 moneta per ogni tuo villaggio e +2 per ogni tua città, da spendere in questo turno."
 },
 "m34": {
  "name": "Levatrice",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 2,
  "supply": 1,
  "effects": [
   "RINFORZA2"
  ],
  "bottom": [],
  "power": "Piazza 2 coloni gratis, ciascuno in una casella dove hai già un tuo pezzo."
 },
 "m35": {
  "name": "Cambiavalute",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 3,
  "supply": 1,
  "effects": [
   "ORO2"
  ],
  "bottom": [],
  "power": "Prendi 2 oro."
 },
 "m36": {
  "name": "Mercante",
  "type": "Speciale",
  "icons": {},
  "coins": 2,
  "cost": 2,
  "supply": 1,
  "effects": [
   "RICAMBIO",
   "ORO1"
  ],
  "bottom": [],
  "power": "Scarta 1 carta dalla mano e pesca 1, oppure scarta 1 carta scoperta del mercato. Prendi 1 oro."
 },
 "m37": {
  "name": "Spia",
  "type": "Speciale",
  "icons": {},
  "coins": 1,
  "cost": 1,
  "supply": 1,
  "effects": [
   "SABOTA2"
  ],
  "bottom": [],
  "power": "Metti 2 carte Sabotatore negli scarti dell’avversario."
 }
};
const STARTER_CARDS = {
 "s01": {
  "name": "Pastore",
  "type": "Icone",
  "icons": {
   "1": 1
  },
  "coins": 1,
  "cost": 0,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "s02": {
  "name": "Vignaiolo",
  "type": "Icone",
  "icons": {
   "2": 1
  },
  "coins": 1,
  "cost": 0,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "s03": {
  "name": "Taglialegna",
  "type": "Icone",
  "icons": {
   "3": 1
  },
  "coins": 1,
  "cost": 0,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "s04": {
  "name": "Contadino",
  "type": "Icone",
  "icons": {
   "4": 1
  },
  "coins": 1,
  "cost": 0,
  "supply": 2,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "s05": {
  "name": "Capraio",
  "type": "Icone",
  "icons": {
   "1": 1,
   "2": 1
  },
  "coins": 1,
  "cost": 0,
  "supply": 1,
  "effects": [],
  "bottom": [],
  "power": ""
 },
 "s06": {
  "name": "Porcaro",
  "type": "Icone",
  "icons": {
   "3": 1,
   "4": 1
  },
  "coins": 2,
  "cost": 0,
  "supply": 1,
  "effects": [],
  "bottom": [],
  "power": ""
 }
};
const JUNK_CARDS = {
 "x01": {
  "name": "Sabotatore",
  "type": "Sabotatore",
  "icons": {},
  "coins": 0,
  "cost": 0,
  "supply": 12,
  "effects": [],
  "bottom": [],
  "power": "Non fa nulla: occupa un posto nella mano. Si toglie dal mazzo con Elimina. Se la riserva finisce, Sabota non ha effetto."
 }
};
const EFFECTS = {
 "PESCA1": {
  "name": "Pesca 1",
  "text": "Pesca 1 carta.",
  "value": 3
 },
 "PESCA2": {
  "name": "Pesca 2",
  "text": "Pesca 2 carte.",
  "value": 6
 },
 "ELIMINA1": {
  "name": "Elimina 1",
  "text": "Elimina dal gioco 1 carta dalla tua mano o dai tuoi scarti.",
  "value": 2.5
 },
 "RIMUOVI1": {
  "name": "Rimuovi 1",
  "text": "Rimuovi 1 colono avversario.",
  "value": 2
 },
 "RIMUOVI2": {
  "name": "Rimuovi 2",
  "text": "Rimuovi fino a 2 coloni avversari.",
  "value": 3
 },
 "ASSEDIO": {
  "name": "Assedio",
  "text": "Sostituisci un villaggio avversario con 1 suo colono.",
  "value": 4
 },
 "MUOVI1": {
  "name": "Muovi 1",
  "text": "Sposta 1 tuo colono in una casella adiacente dove hai già un tuo pezzo.",
  "value": 1
 },
 "MUOVI2": {
  "name": "Muovi 2",
  "text": "Sposta fino a 2 tuoi coloni, ciascuno in una casella adiacente dove hai già un tuo pezzo.",
  "value": 1.75
 },
 "MUOVI3": {
  "name": "Muovi 3",
  "text": "Sposta fino a 3 tuoi coloni, ciascuno in una casella adiacente dove hai già un tuo pezzo.",
  "value": 2.5
 },
 "RINFORZA1": {
  "name": "Rinforza 1",
  "text": "Piazza 1 colono gratis in una casella dove hai già un tuo pezzo.",
  "value": 1.5
 },
 "RINFORZA2": {
  "name": "Rinforza 2",
  "text": "Piazza 2 coloni gratis, ciascuno in una casella dove hai già un tuo pezzo.",
  "value": 2.75
 },
 "FONDAZIONE": {
  "name": "Fondazione",
  "text": "In questo schieramento, la conversione di 2 coloni in villaggio non costa icone.",
  "value": 1.5
 },
 "CARTOGRAFO": {
  "name": "Cartografo",
  "text": "Guarda le prime 3 carte del tuo mazzo: mettine 1 in mano, le altre tornano in cima.",
  "value": 2.5
 },
 "TRIBUTO": {
  "name": "Tributo",
  "text": "+1 moneta per ogni tuo villaggio e +2 per ogni tua città, da spendere in questo turno.",
  "value": 3
 },
 "RICAMBIO": {
  "name": "Ricambio",
  "text": "Scarta 1 carta dalla mano e pesca 1, oppure scarta 1 carta scoperta del mercato.",
  "value": 0.75
 },
 "ORO1": {
  "name": "Oro 1",
  "text": "Prendi 1 oro.",
  "value": 1.75
 },
 "ORO2": {
  "name": "Oro 2",
  "text": "Prendi 2 oro.",
  "value": 3.5
 },
 "SABOTA1": {
  "name": "Sabota 1",
  "text": "Metti 1 carta Sabotatore negli scarti dell’avversario.",
  "value": 1
 },
 "SABOTA2": {
  "name": "Sabota 2",
  "text": "Metti 2 carte Sabotatore negli scarti dell’avversario.",
  "value": 2
 }
};


// Regolamento di prova v0.6 · mazzo v1.5
const GRID = [
  [1, 1, 0, 1, 1],
  [3, 2, 3, 4, 4],
  [2, 0, 0, 4, 2],
  [3, 2, 3, 4, 4],
  [2, 3, 2, 3, 2],
];

const TERRAINS = {
  0: { name: 'Lago', icon: '≈', className: 'lake' },
  1: { name: 'Montagna', icon: '▲', className: 'mountain' },
  2: { name: 'Collina', icon: '◒', className: 'hill' },
  3: { name: 'Foresta', icon: '♠', className: 'forest' },
  4: { name: 'Campo', icon: '✦', className: 'field' },
  J: { name: 'Jolly', icon: '★', className: 'jolly' },
};

const CARDS = { ...STARTER_CARDS, ...MARKET_CARDS, ...JUNK_CARDS };
const JUNK_KEY = Object.keys(JUNK_CARDS)[0] || null;
const MARKET_KEYS = Object.keys(MARKET_CARDS);
const STARTER_KEYS = Object.keys(STARTER_CARDS);
const RESERVE = { col: 15, vil: 6, city: 3 };
const PLAYER_NAMES = ['Ocra', 'Indaco'];
// Compensazione da testare: oro iniziale [primo giocatore, secondo giocatore].
const START_ORO = [1, 2];

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
const LINES = [];
for (const [dr, dc] of DIRECTIONS) {
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const cells = Array.from({ length: 4 }, (_, i) => [r + i * dr, c + i * dc]);
      if (cells.every(([rr, cc]) => rr >= 0 && rr < 5 && cc >= 0 && cc < 5 && GRID[rr][cc] !== 0)) {
        LINES.push(cells.map(([rr, cc]) => rr * 5 + cc));
      }
    }
  }
}

function lineCounts() {
  const counts = Array(25).fill(0);
  for (const line of LINES) for (const i of line) counts[i] += 1;
  return counts;
}

const terrainAt = (index) => GRID[Math.floor(index / 5)][index % 5];
const coordOf = (index) => `${'ABCDE'[index % 5]}${Math.floor(index / 5) + 1}`;
function neighbors(index) {
  const r = Math.floor(index / 5), c = index % 5;
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([rr, cc]) => rr >= 0 && rr < 5 && cc >= 0 && cc < 5)
    .map(([rr, cc]) => rr * 5 + cc);
}
const playable = (index) => terrainAt(index) !== 0;

// ---------- Pezzi e controllo
const emptyCell = () => ({ col: [0, 0], vil: [0, 0], city: null });
function rankOf(cell, player) {
  if (!cell) return 0;
  if (cell.city === player) return 3;
  return cell.vil[player] ? 2 : cell.col[player] ? 1 : 0;
}
function controller(cell) {
  if (!cell) return null;
  if (cell.city !== null) return cell.city;
  const a = rankOf(cell, 0), b = rankOf(cell, 1);
  return a === b ? null : a > b ? 0 : 1;
}
const hasPiece = (cell, player) => !!cell && (cell.city === player || cell.vil[player] > 0 || cell.col[player] > 0);
function used(board, player, kind) {
  let total = 0;
  for (const cell of board) {
    if (!cell) continue;
    if (kind === 'city') total += cell.city === player ? 1 : 0;
    else total += cell[kind][player];
  }
  return total;
}
const reserveLeft = (board, player, kind) => RESERVE[kind] - used(board, player, kind);
function controlledCount(board, player) { return board.filter((cell) => controller(cell) === player).length; }

/**
 * Azioni di costruzione su una casella, condivise da motore e automa.
 * kind: 'col' (1 icona), 'vil' (2 coloni → villaggio), 'city' (villaggio + 3 coloni → città),
 *       'cityPrize' (premio Crocevia: villaggio + 1 colono → città).
 */
function canBuild(board, index, player, kind) {
  const cell = board[index];
  if (!cell || cell.city !== null) return false;
  if (kind === 'col') return reserveLeft(board, player, 'col') > 0;
  if (kind === 'vil') return !cell.vil[player] && cell.col[player] >= 2 && reserveLeft(board, player, 'vil') > 0;
  if (kind === 'city') return cell.vil[player] && cell.col[player] >= 3 && reserveLeft(board, player, 'city') > 0;
  if (kind === 'cityPrize') return cell.vil[player] && cell.col[player] >= 1 && reserveLeft(board, player, 'city') > 0;
  return false;
}
function applyBuild(board, index, player, kind) {
  const cell = board[index];
  if (kind === 'col') cell.col[player] += 1;
  else if (kind === 'vil') { cell.col[player] -= 2; cell.vil[player] = 1; }
  else { board[index] = { col: [0, 0], vil: [0, 0], city: player }; }
}

// ---------- Obiettivi
const ctrlOf = (state) => state.board.map(controller);
const at = (r, c) => (r >= 0 && r < 5 && c >= 0 && c < 5 ? r * 5 + c : -1);
const developed = (cell, p) => !!cell && (cell.city === p || cell.vil[p] > 0);
const OBJECTIVES = [
  { id: 1, name: 'Angolo di frontiera', text: 'Controlla 3 caselle a L: una casella, una vicina in verticale e una in orizzontale.', difficulty: 2,
    reward: { jolly: 1 }, rewardText: '+1 icona Jolly nel prossimo schieramento.',
    check: (s, p) => { const k = ctrlOf(s); return k.some((o, i) => { if (o !== p) return false; const r = Math.floor(i / 5), c = i % 5; return [at(r - 1, c), at(r + 1, c)].some((j) => j >= 0 && k[j] === p) && [at(r, c - 1), at(r, c + 1)].some((j) => j >= 0 && k[j] === p); }); } },
  { id: 2, name: 'Sentiero diagonale', text: 'Controlla 3 caselle consecutive sulla stessa diagonale.', difficulty: 3,
    reward: { village: 1 }, rewardText: 'Nel prossimo schieramento, 1 conversione in villaggio gratis.',
    check: (s, p) => { const k = ctrlOf(s); for (const [dr, dc] of [[1, 1], [1, -1]]) for (let r = 0; r < 5; r += 1) for (let c = 0; c < 5; c += 1) { const t = [0, 1, 2].map((i) => at(r + i * dr, c + i * dc)); if (t.every((j) => j >= 0 && k[j] === p)) return true; } return false; } },
  { id: 3, name: 'Riva presidiata', text: 'Controlla le 3 caselle giocabili vicine a uno stesso lago.', difficulty: 3,
    reward: { oro: 2 }, rewardText: '+2 oro, subito.',
    check: (s, p) => { const k = ctrlOf(s); return [2, 11, 12].some((lake) => { const n = neighbors(lake).filter(playable); return n.length && n.every((j) => k[j] === p); }); } },
  { id: 4, name: 'Quattro terre', text: 'Controlla almeno 1 Montagna, 1 Collina, 1 Foresta e 1 Campo.', difficulty: 3,
    reward: { oro: 2 }, rewardText: '+2 oro, subito.',
    check: (s, p) => { const k = ctrlOf(s); return [1, 2, 3, 4].every((t) => k.some((o, i) => o === p && terrainAt(i) === t)); } },
  { id: 5, name: 'Quadrato', text: 'Controlla le 4 caselle di un quadrato 2×2 senza laghi.', difficulty: 4,
    reward: { freeBuy: 4 }, rewardText: 'Prendi gratis una carta scoperta di costo massimo 4.',
    check: (s, p) => { const k = ctrlOf(s); for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if ([at(r, c), at(r + 1, c), at(r, c + 1), at(r + 1, c + 1)].every((j) => k[j] === p)) return true; return false; } },
  { id: 6, name: 'Boschi abitati', text: 'Controlla 2 Foreste con un tuo villaggio (o città) su ciascuna.', difficulty: 4,
    reward: { jolly: 2 }, rewardText: '+2 icone Jolly nel prossimo schieramento.',
    check: (s, p) => s.board.filter((cell, i) => terrainAt(i) === 3 && controller(cell) === p && developed(cell, p)).length >= 2 },
  { id: 7, name: 'Tre vette', text: 'Controlla 3 delle 4 Montagne, almeno una con un tuo villaggio o città.', difficulty: 4,
    reward: { trash: 2 }, rewardText: 'Elimina fino a 2 carte dalla mano o dagli scarti.',
    check: (s, p) => { const m = s.board.map((cell, i) => ({ cell, i })).filter(({ cell, i }) => terrainAt(i) === 1 && controller(cell) === p); return m.length >= 3 && m.some(({ cell }) => developed(cell, p)); } },
  { id: 8, name: 'Centro fortificato', text: 'Controlla una tua città e almeno 2 caselle vicine.', difficulty: 4,
    reward: { jolly: 1, village: 1 }, rewardText: '+1 icona Jolly e 1 conversione in villaggio gratis nel prossimo schieramento.',
    check: (s, p) => { const k = ctrlOf(s); return s.board.some((cell, i) => cell?.city === p && neighbors(i).filter((j) => k[j] === p).length >= 2); } },
  { id: 9, name: 'Crocevia', text: 'Controlla una casella e tutte le sue 4 vicine (solo D2 e D4).', difficulty: 5,
    reward: { city: 1 }, rewardText: 'Nel prossimo schieramento trasforma in città un tuo villaggio con almeno 1 colono, senza icone.',
    check: (s, p) => { const k = ctrlOf(s); return k.some((o, i) => o === p && neighbors(i).length === 4 && neighbors(i).every((j) => k[j] === p)); } },
  { id: 10, name: 'Due città', text: 'Possiedi 2 città su due terreni diversi.', difficulty: 5,
    reward: { oro: 4 }, rewardText: '+4 oro, subito.',
    check: (s, p) => new Set(s.board.map((cell, i) => (cell?.city === p ? terrainAt(i) : null)).filter((t) => t !== null)).size >= 2 },
];
const objectiveById = (id) => OBJECTIVES.find((o) => o.id === id);

// ---------- Mazzi
function shuffle(cards, random = Math.random) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function draw(state, player, amount) {
  const random = state.random || Math.random;
  let drawn = 0;
  for (let i = 0; i < amount; i += 1) {
    if (player.deck.length === 0 && player.discard.length) {
      player.deck = shuffle(player.discard, random);
      player.discard = [];
    }
    if (player.deck.length === 0) break;
    player.hand.push(player.deck.pop());
    drawn += 1;
  }
  return drawn;
}
const newCard = (state, key) => ({ id: state.nextId++, key });
const emptyBonus = () => ({ jolly: 0, village: 0, city: 0, freeBuy: 0, trash: 0 });
const log = (state, text) => { state.log.unshift(text); };
const me = (state) => state.players[state.current];

function newGame(random = Math.random, mode = 'hotseat') {
  const state = {
    version: 9, mode, nextId: 1,
    board: GRID.flat().map((t) => (t ? emptyCell() : null)),
    market: [], marketDeck: [], marketDiscard: [], marketExhausted: false,
    junkPile: JUNK_KEY ? JUNK_CARDS[JUNK_KEY].supply : 0, resumePhase: 'actions', boughtThisTurn: false,
    objectives: { open: [], deck: [] },
    players: [0, 1].map((index) => ({
      name: index === 1 && mode === 'automa' ? 'Automa' : PLAYER_NAMES[index],
      deck: [], hand: [], discard: [], played: [], trashed: [], claimed: [], oro: 0,
      bonus: emptyBonus(), next: emptyBonus(),
    })),
    current: random() < 0.5 ? 0 : 1, first: null, turn: 1,
    phase: 'actions', deployed: false, build: null, pending: [], effect: null, coins: 0,
    winner: null, winningLine: null, endReason: null, log: [],
  };
  state.first = state.current;
  state.marketDeck = shuffle(MARKET_KEYS.flatMap((key) => Array(CARDS[key].supply).fill(key)), random);
  state.market = state.marketDeck.splice(0, 5);
  const objectiveIds = shuffle(OBJECTIVES.map((o) => o.id), random);
  state.objectives.open = objectiveIds.splice(0, 3);
  state.objectives.deck = objectiveIds;
  const starterKeys = Object.keys(STARTER_CARDS).flatMap((key) => Array(STARTER_CARDS[key].supply).fill(key));
  state.players.forEach((player, index) => {
    player.deck = shuffle(starterKeys.map((key) => newCard(state, key)), random);
    // Compensazione da testare: il primo giocatore pesca 4 carte nella prima mano.
    for (let i = 0; i < (index === state.first ? 4 : 5); i += 1) player.hand.push(player.deck.pop());
    player.oro = index === state.first ? START_ORO[0] : START_ORO[1];
  });
  log(state, `Inizia ${state.players[state.current].name} con 4 carte e ${START_ORO[0]} oro.`);
  return state;
}

// ---------- Vittoria e fine partita
function checkWinner(state) {
  if (state.winner !== null) return true;
  for (const player of [state.current, 1 - state.current]) {
    for (const line of LINES) {
      if (line.every((index) => controller(state.board[index]) === player)) {
        state.winner = player;
        state.winningLine = line;
        state.endReason = 'line';
        state.phase = 'finished';
        log(state, `${state.players[player].name} vince con quattro in fila!`);
        return true;
      }
    }
  }
  return false;
}
function finishByCount(state, reason) {
  const score = [0, 1].map((p) => [controlledCount(state.board, p), used(state.board, p, 'city'), used(state.board, p, 'vil')]);
  let winner = -1;
  for (let k = 0; k < 3 && winner === -1; k += 1) if (score[0][k] !== score[1][k]) winner = score[0][k] > score[1][k] ? 0 : 1;
  state.winner = winner;
  state.endReason = reason;
  state.phase = 'finished';
  log(state, winner === -1 ? `Partita finita (${reason}): pareggio.` : `Partita finita (${reason}): vince ${state.players[winner].name} con ${score[winner][0]} caselle.`);
}

// ---------- Fase azioni: carte Speciale
function playSpecial(state, id) {
  if (state.phase !== 'actions') throw new Error('Ora non puoi giocare carte Speciale.');
  const player = me(state);
  const card = player.hand.find((item) => item.id === id);
  if (!card) throw new Error('La carta non è nella tua mano.');
  if (CARDS[card.key].type !== 'Speciale') throw new Error('Questa carta non è una Speciale: usala per schierare o come monete.');
  player.hand = player.hand.filter((item) => item !== card);
  player.played.push(card);
  log(state, `${player.name} gioca ${CARDS[card.key].name}.`);
  state.pending.push(...CARDS[card.key].effects.map((code) => ({ code, origin: null, source: CARDS[card.key].name })));
  resolvePending(state);
  return state;
}

// ---------- Schieramento
function deployBudget(state, ids, index) {
  const terrain = terrainAt(index);
  const player = me(state);
  const cards = ids.map((id) => player.hand.find((item) => item.id === id));
  if (cards.some((item) => !item)) throw new Error('Una carta selezionata non è nella mano.');
  if (cards.some((item) => CARDS[item.key].type !== 'Icone')) throw new Error('Per schierare usa solo carte con icone.');
  if (cards.some((item) => !(CARDS[item.key].icons[terrain] || CARDS[item.key].icons.J))) throw new Error(`Tutte le carte devono avere l’icona ${TERRAINS[terrain].name} o Jolly.`);
  const icons = cards.reduce((sum, item) => sum + (CARDS[item.key].icons[terrain] || 0) + (CARDS[item.key].icons.J || 0), 0);
  const freeVillage = cards.filter((item) => CARDS[item.key].effects.includes('FONDAZIONE')).length;
  return { cards, icons: icons + player.bonus.jolly, freeVillage: freeVillage + player.bonus.village, freeCity: player.bonus.city };
}
const hasDeployBonus = (state) => { const b = me(state).bonus; return b.jolly + b.village + b.city > 0; };

function deploy(state, ids, index) {
  if (state.phase !== 'actions') throw new Error('Ora non puoi schierare.');
  if (state.deployed) throw new Error('Hai già schierato in questo turno.');
  if (!Number.isInteger(index) || !playable(index)) throw new Error('Scegli una casella senza lago.');
  if (state.board[index].city !== null) throw new Error('La casella è chiusa da una città.');
  if (!ids.length && !hasDeployBonus(state)) throw new Error('Seleziona le carte con il terreno della casella.');
  const budget = deployBudget(state, ids, index);
  const player = me(state);
  player.hand = player.hand.filter((item) => !ids.includes(item.id));
  player.played.push(...budget.cards);
  player.bonus.jolly = 0; player.bonus.village = 0; player.bonus.city = 0;
  state.deployed = true;
  state.build = { cell: index, icons: budget.icons, freeVillage: budget.freeVillage, freeCity: budget.freeCity, effects: budget.cards.flatMap((item) => CARDS[item.key].effects.filter((code) => code !== 'FONDAZIONE').map((code) => ({ code, origin: index, source: CARDS[item.key].name }))) };
  state.phase = 'build';
  log(state, `${player.name} schiera in ${coordOf(index)} con ${budget.icons} icone.`);
  return state;
}

function buildOptions(state) {
  const b = state.build;
  if (state.phase !== 'build' || !b) return [];
  const p = state.current;
  const cell = state.board[b.cell];
  return [
    { kind: 'col', label: 'Piazza colono', cost: '1 icona', enabled: b.icons > 0 && canBuild(state.board, b.cell, p, 'col') },
    { kind: 'vil', label: 'Villaggio (2 coloni)', cost: b.freeVillage ? 'gratis' : '1 icona', enabled: (b.freeVillage > 0 || b.icons > 0) && canBuild(state.board, b.cell, p, 'vil') },
    { kind: 'city', label: 'Città (villaggio + 3 coloni)', cost: '1 icona', enabled: b.icons > 0 && canBuild(state.board, b.cell, p, 'city') },
    ...(b.freeCity ? [{ kind: 'cityPrize', label: 'Città (premio Crocevia)', cost: 'villaggio + 1 colono', enabled: canBuild(state.board, b.cell, p, 'cityPrize') && !(cell.city !== null) }] : []),
  ];
}

function buildAction(state, kind) {
  const option = buildOptions(state).find((o) => o.kind === kind);
  if (!option || !option.enabled) throw new Error('Questa costruzione non è possibile ora.');
  const b = state.build;
  if (kind === 'vil' && b.freeVillage > 0) b.freeVillage -= 1;
  else if (kind === 'cityPrize') b.freeCity = 0;
  else b.icons -= 1;
  applyBuild(state.board, b.cell, state.current, kind);
  const names = { col: 'piazza un colono', vil: 'costruisce un villaggio', city: 'fonda una città', cityPrize: 'fonda una città (premio)' };
  log(state, `${me(state).name} ${names[kind]} in ${coordOf(b.cell)}.`);
  if (checkWinner(state)) return state;
  return state;
}

function finishBuild(state) {
  if (state.phase !== 'build') throw new Error('Non stai schierando.');
  const b = state.build;
  if (b.icons > 0) log(state, `${b.icons} ${b.icons === 1 ? 'icona non spesa si perde' : 'icone non spese si perdono'}.`);
  state.pending.push(...b.effects);
  state.lastDeploy = b.cell;
  state.build = null;
  state.phase = 'actions';
  resolvePending(state);
  return state;
}

// ---------- Effetti (parole chiave con numero: PESCA1, RIMUOVI2, MUOVI2, RINFORZA1, ORO2…)
function parseEffect(code) {
  const m = /^([A-Z]+?)(\d)?$/.exec(code);
  return { kind: m ? m[1] : code, n: m && m[2] ? Number(m[2]) : 1 };
}

function effectTargets(state) {
  const e = state.effect;
  if (!e) return [];
  const p = state.current, o = 1 - p, board = state.board, player = me(state);
  const cells = board.map((cell, i) => ({ cell, i })).filter(({ cell }) => cell && cell.city === null);
  switch (e.kind) {
    case 'RIMUOVI': return cells.filter(({ cell }) => cell.col[o] > 0).map(({ i }) => i);
    case 'ASSEDIO': return cells.filter(({ cell }) => cell.vil[o] > 0).map(({ i }) => i);
    case 'MUOVI':
      if (e.from === undefined) return cells.filter(({ cell, i }) => cell.col[p] > 0 && neighbors(i).some((j) => board[j] && board[j].city === null && hasPiece(board[j], p))).map(({ i }) => i);
      return neighbors(e.from).filter((j) => board[j] && board[j].city === null && hasPiece(board[j], p));
    case 'RINFORZA':
      if (reserveLeft(board, p, 'col') <= 0) return [];
      return cells.filter(({ cell }) => hasPiece(cell, p)).map(({ i }) => i);
    case 'ELIMINA': return [...player.hand, ...player.discard].map((item) => item.id);
    case 'CARTOGRAFO': return e.cards.map((item) => item.id);
    case 'RICAMBIO': return [...player.hand.map((item) => item.id), ...state.market.map((_, i) => `m${i}`)];
    default: return [];
  }
}

function startEffect(state, item) {
  const player = me(state);
  const { kind, n } = parseEffect(item.code);
  const name = EFFECTS[item.code]?.name || item.code;
  if (kind === 'PESCA') {
    const drawn = draw(state, player, n);
    log(state, `${player.name} pesca ${drawn} ${drawn === 1 ? 'carta' : 'carte'} (${item.source}).`);
    return false;
  }
  if (kind === 'ORO') {
    player.oro += n;
    log(state, `${player.name} prende ${n} oro (${item.source}).`);
    return false;
  }
  if (kind === 'TRIBUTO') {
    const coins = used(state.board, state.current, 'vil') + 2 * used(state.board, state.current, 'city');
    state.coins += coins;
    log(state, `${player.name} riscuote ${coins} monete di tributo.`);
    return false;
  }
  if (kind === 'FONDAZIONE') return false;
  if (kind === 'SABOTA') {
    const rival = state.players[1 - state.current];
    let given = 0;
    for (let i = 0; i < n && state.junkPile > 0 && JUNK_KEY; i += 1) { rival.discard.push(newCard(state, JUNK_KEY)); state.junkPile -= 1; given += 1; }
    log(state, given ? `${player.name} mette ${given} ${given === 1 ? 'Sabotatore' : 'Sabotatori'} negli scarti di ${rival.name}.` : 'Non ci sono più Sabotatori.');
    return false;
  }
  const effect = { ...item, kind, n, name, done: 0 };
  if (kind === 'CARTOGRAFO') {
    if (player.deck.length < 3 && player.discard.length) {
      player.deck = [...shuffle(player.discard), ...player.deck];
      player.discard = [];
    }
    effect.cards = player.deck.splice(-3);
  }
  state.effect = effect;
  if (!effectTargets(state).length) {
    if (effect.cards) player.deck.push(...effect.cards);
    state.effect = null;
    log(state, `${name}: nessun bersaglio valido.`);
    return false;
  }
  state.phase = 'effect';
  return true;
}

function resolvePending(state) {
  while (state.pending.length && state.winner === null) {
    const item = state.pending.shift();
    if (startEffect(state, item)) return;
  }
  if (state.winner !== null) return;
  state.phase = state.resumePhase || 'actions';
  if (state.phase === 'purchase' && me(state).hand.length) spendHand(state);
}

function closeEffect(state) {
  state.effect = null;
  if (checkWinner(state)) return;
  state.phase = state.resumePhase || 'actions';
  resolvePending(state);
}

function refillMarket(state) {
  if (state.marketDeck.length) state.market.push(state.marketDeck.shift());
  else state.marketExhausted = true;
}

function chooseTarget(state, target) {
  if (state.phase !== 'effect') throw new Error('Non c’è un effetto da risolvere.');
  const e = state.effect;
  if (!effectTargets(state).includes(target)) throw new Error('Bersaglio non valido.');
  const p = state.current, o = 1 - p, board = state.board, player = me(state);
  switch (e.kind) {
    case 'RIMUOVI': board[target].col[o] -= 1; log(state, `${player.name} rimuove 1 colono avversario in ${coordOf(target)}.`); break;
    case 'ASSEDIO':
      board[target].vil[o] = 0;
      if (reserveLeft(board, o, 'col') > 0) board[target].col[o] += 1;
      log(state, `${player.name} assedia il villaggio in ${coordOf(target)}.`);
      break;
    case 'MUOVI':
      if (e.from === undefined) { e.from = target; return state; }
      board[e.from].col[p] -= 1; board[target].col[p] += 1;
      log(state, `${player.name} sposta un colono da ${coordOf(e.from)} a ${coordOf(target)}.`);
      e.from = undefined;
      break;
    case 'RINFORZA': board[target].col[p] += 1; log(state, `${player.name} rinforza ${coordOf(target)} con un colono.`); break;
    case 'ELIMINA': {
      const card = player.hand.find((item) => item.id === target) || player.discard.find((item) => item.id === target);
      player.hand = player.hand.filter((item) => item.id !== target);
      player.discard = player.discard.filter((item) => item.id !== target);
      player.trashed.push(card);
      log(state, `${player.name} elimina ${CARDS[card.key].name} dal mazzo.`);
      break;
    }
    case 'CARTOGRAFO': {
      const card = e.cards.find((item) => item.id === target);
      player.hand.push(card);
      player.deck.push(...e.cards.filter((item) => item !== card));
      log(state, `${player.name} prende ${CARDS[card.key].name} dal Cartografo.`);
      break;
    }
    case 'RICAMBIO':
      if (typeof target === 'string') {
        const [key] = state.market.splice(Number(target.slice(1)), 1);
        state.marketDiscard.push(key);
        refillMarket(state);
        log(state, `${player.name} scarta ${CARDS[key].name} dal mercato.`);
      } else {
        const card = player.hand.find((item) => item.id === target);
        player.hand = player.hand.filter((item) => item !== card);
        player.discard.push(card);
        draw(state, player, 1);
        log(state, `${player.name} cambia ${CARDS[card.key].name} con una nuova carta.`);
      }
      break;
    default: break;
  }
  e.done += 1;
  if (checkWinner(state)) return state;
  if (e.done < e.n && effectTargets(state).length) return state;
  closeEffect(state);
  return state;
}

function skipEffect(state) {
  if (state.phase !== 'effect') throw new Error('Non c’è un effetto da saltare.');
  const e = state.effect;
  if (e.kind === 'CARTOGRAFO') me(state).deck.push(...e.cards);
  closeEffect(state);
  return state;
}

// ---------- Acquisti
// Negli acquisti tutte le carte rimaste in mano si spendono per la parte sotto: monete ed effetti sotto.
function spendHand(state) {
  const player = me(state);
  const cards = player.hand;
  if (!cards.length) return;
  player.hand = [];
  player.played.push(...cards);
  const coins = cards.reduce((sum, item) => sum + CARDS[item.key].coins, 0);
  state.coins += coins;
  for (const item of cards) {
    for (const code of CARDS[item.key].bottom || []) state.pending.push({ code, origin: null, source: CARDS[item.key].name });
  }
  resolvePending(state);
}
function toPurchase(state) {
  if (state.phase !== 'actions') throw new Error('Concludi prima gli effetti in corso.');
  state.phase = 'purchase';
  state.resumePhase = 'purchase';
  spendHand(state);
  return state;
}
function spendCards(state) { spendHand(state); return state; }
function canBuy(state, key) {
  const cost = CARDS[key].cost;
  return state.phase === 'purchase' && state.market.includes(key) && (me(state).bonus.freeBuy >= cost || state.coins + me(state).oro >= cost);
}
function buy(state, key) {
  if (state.phase !== 'purchase') throw new Error('Ora non puoi acquistare.');
  if (!state.market.includes(key)) throw new Error('Carta non disponibile nel mercato.');
  const player = me(state);
  const cost = CARDS[key].cost;
  let free = false;
  if (player.bonus.freeBuy >= cost) { player.bonus.freeBuy = 0; free = true; }
  else if (state.coins + player.oro >= cost) {
    const fromOro = Math.max(0, cost - state.coins);
    state.coins = Math.max(0, state.coins - cost);
    player.oro -= fromOro;
  } else throw new Error(`Servono ${cost} monete; hai ${state.coins} monete e ${player.oro} oro.`);
  player.deck.push(newCard(state, key));
  state.market.splice(state.market.indexOf(key), 1);
  refillMarket(state);
  state.boughtThisTurn = true;
  log(state, `${player.name} ${free ? 'prende gratis' : 'acquista'} ${CARDS[key].name}${free ? '' : ` per ${cost}`}.`);
  return state;
}
function finishPurchase(state) {
  if (state.phase !== 'purchase') throw new Error('Non sei nella fase di acquisto.');
  if (!state.boughtThisTurn) {
    me(state).oro += 1;
    log(state, `${me(state).name} non compra nulla e prende 1 oro.`);
  }
  state.phase = 'end';
  return state;
}

// ---------- Fine turno
function claimableObjectives(state) {
  return state.objectives.open.filter((id) => objectiveById(id).check(state, state.current));
}
function startTurn(state) {
  const player = me(state);
  const next = player.next;
  for (const key of ['jolly', 'village', 'city', 'trash']) player.bonus[key] += next[key];
  player.bonus.freeBuy = Math.max(player.bonus.freeBuy, next.freeBuy);
  player.next = emptyBonus();
  state.coins = 0;
  state.deployed = false;
  state.lastDeploy = null;
  state.boughtThisTurn = false;
  state.resumePhase = 'actions';
  state.phase = 'actions';
  const trash = player.bonus.trash;
  player.bonus.trash = 0;
  for (let i = 0; i < trash; i += 1) state.pending.push({ code: 'ELIMINA1', origin: null, source: 'Tre vette' });
  resolvePending(state);
}
function endTurn(state, claimId = null) {
  if (state.phase !== 'end') throw new Error('Concludi prima le azioni del turno.');
  const player = me(state);
  if (claimId !== null) {
    if (!claimableObjectives(state).includes(claimId)) throw new Error('Non soddisfi questo obiettivo.');
    const objective = objectiveById(claimId);
    for (const [key, value] of Object.entries(objective.reward)) {
      if (key === 'oro') player.oro += value;
      else player.next[key] = key === 'freeBuy' ? Math.max(player.next[key], value) : player.next[key] + value;
    }
    player.claimed.push(claimId);
    state.objectives.open = state.objectives.open.filter((id) => id !== claimId);
    if (state.objectives.deck.length) state.objectives.open.push(state.objectives.deck.shift());
    log(state, `${player.name} reclama «${objective.name}».`);
  }
  player.discard.push(...player.hand, ...player.played);
  player.hand = [];
  player.played = [];
  player.bonus.jolly = 0; player.bonus.village = 0; player.bonus.city = 0;
  state.coins = 0;
  draw(state, player, 5);
  const noColonists = [0, 1].some((p) => reserveLeft(state.board, p, 'col') === 0);
  if (noColonists) { finishByCount(state, 'coloni esauriti'); return state; }
  if (state.marketExhausted) { finishByCount(state, 'mercato esaurito'); return state; }
  state.current = 1 - state.current;
  if (state.current === state.first) state.turn += 1;
  log(state, `Turno di ${me(state).name}.`);
  startTurn(state);
  return state;
}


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

function playAutoTurn(state) {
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

function playAutomaTurn(state) {
  if (state.mode !== 'automa' || state.current !== 1 || state.winner !== null) throw new Error('Non è il turno dell’automa.');
  return playAutoTurn(state);
}

// Ritratti degli abitanti: SVG piatti generati da una scheda per carta.
// Area 200×170: il soggetto sta nei due terzi alti, perché in basso può esserci il riquadro dell'effetto.

const PAL = {
  skin: ['#f1c9a5', '#d9a77f', '#a8714f'],
  hair: { nero: '#2b2118', castano: '#6b4423', biondo: '#c99a4a', grigio: '#9a948a', rosso: '#9c4a2a' },
};

const BG = {
  1: '<rect width="200" height="170" fill="#f1ece0"/><path d="M0 110 34 56l24 30 30-50 40 58 22-20 50 48v48H0z" fill="#d6ccb1"/><path d="m88 36-11 17 7 4 4-6 6 5 6-4z" fill="#fff"/><path d="M0 170v-50l34-22 28 20 36-30 46 40 26-16 30 26v32z" fill="#bcae8f"/>',
  2: '<rect width="200" height="170" fill="#f3ead9"/><circle cx="168" cy="34" r="13" fill="#f3d98a"/><path d="M0 104c36-28 72-28 106-8s62 10 94-6v80H0z" fill="#dcc59c"/><path d="M0 170v-44c44-24 84-22 120-6s56 6 80-4v54z" fill="#c4a676"/>',
  3: '<rect width="200" height="170" fill="#e7eedb"/><path d="m24 52-15 30h9l-12 22h36L30 82h9zM176 44l-17 34h10l-14 26h42l-14-26h10zM58 70l-11 22h7l-9 16h26l-9-16h7zM150 74l-10 20h6l-8 14h24l-8-14h6z" fill="#7da35c"/><path d="M0 170v-58c50-14 140-14 200 0v58z" fill="#a8c385"/>',
  4: '<rect width="200" height="170" fill="#f8eccb"/><circle cx="34" cy="36" r="15" fill="#f2c55e"/><path d="M0 92h200v78H0z" fill="#eec457"/><g fill="#c99a2a"><path d="M14 92v-14M40 92v-16M170 92v-15M190 92v-13" stroke="#c99a2a" stroke-width="1.5"/><ellipse cx="14" cy="76" rx="2.2" ry="4"/><ellipse cx="40" cy="73" rx="2.2" ry="4"/><ellipse cx="170" cy="75" rx="2.2" ry="4"/><ellipse cx="190" cy="77" rx="2.2" ry="4"/></g><path d="M0 108 200 102M0 128 200 116M0 150 200 132" stroke="#c99a2a" stroke-width="2" fill="none"/>',
  J: '<rect width="200" height="170" fill="#f4ecd6"/><circle cx="160" cy="36" r="13" fill="#f2c55e"/><path d="M0 170v-62c36-18 64-18 100 0s64 18 100 0v62z" fill="#dccd9f"/><path d="M40 170c8-24 24-44 46-56" stroke="#b39a5f" stroke-width="5" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>',
  X: '<rect width="200" height="170" fill="#d9d5dc"/><path d="M0 170v-40h200v40z" fill="#b9b3bf"/><path d="M150 40c10 0 18 6 20 16" stroke="#a49fa9" stroke-width="3" fill="none"/>',
  S: '<rect width="200" height="170" fill="#efe9f6"/><path d="M0 170v-66h22v-16l12-10 12 10v16h16v-24l14-12 14 12v24h20v-14l12-10 12 10v14h18v-30l14-12 14 12v30h20v66z" fill="#d9cfe8"/><path d="M0 170v-36h200v36z" fill="#c9bcdf"/>',
};

const artRaw = (s) => s;
// ---------- Attrezzi, impugnati dalla mano destra (in figura a destra, intorno a 146,124)
const PROPS = {
  bastone: artRaw('<path d="M148 30v140" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M148 40c0-20 22-20 22-2" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/>'),
  piccone: artRaw('<path d="m132 168 30-104" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M138 70c12-14 32-12 42 2" stroke="#8d96a0" stroke-width="7" fill="none" stroke-linecap="round"/>'),
  ascia: artRaw('<path d="m136 168 18-110" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="m150 62 22-10 4 26-22-2z" fill="#8d96a0"/>'),
  falce: artRaw('<path d="M146 168V96" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M146 98c26-2 34-30 16-46 8 18 0 34-16 38z" fill="#9aa3ad"/>'),
  forcone: artRaw('<path d="M150 170V44" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M138 50V30M150 44V24M162 50V30M138 50h24" stroke="#8d96a0" stroke-width="3.5" fill="none" stroke-linecap="round"/>'),
  zappa: artRaw('<path d="m134 168 26-110" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="m154 60 22 6-4 14-20-6z" fill="#8d96a0"/>'),
  pala: artRaw('<path d="M148 170V58" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M138 36h20l-2 24h-16z" fill="#4b4a48"/>'),
  uva: artRaw('<path d="M128 116h40l-6 26h-28z" fill="#9a6a3a"/><circle cx="140" cy="110" r="6" fill="#6b3f7a"/><circle cx="151" cy="108" r="6" fill="#7d4b8e"/><circle cx="146" cy="100" r="6" fill="#6b3f7a"/><circle cx="158" cy="112" r="5" fill="#5d3569"/>'),
  vaso: artRaw('<path d="M136 96h22l-3 8c10 6 12 22 4 32h-24c-8-10-6-26 4-32z" fill="#c0663a"/><path d="M136 116h22" stroke="#e9a37a" stroke-width="3"/>'),
  formaggio: artRaw('<ellipse cx="148" cy="122" rx="22" ry="10" fill="#e9c46a"/><path d="M126 122v8c0 6 44 6 44 0v-8" fill="#d8ac45"/><path d="m148 118 14-4" stroke="#b8862f" stroke-width="2"/>'),
  castagne: artRaw('<path d="M128 118h40l-6 22h-28z" fill="#9a6a3a"/><circle cx="138" cy="112" r="6" fill="#6e3f22"/><circle cx="150" cy="110" r="6" fill="#7e4a28"/><circle cx="160" cy="114" r="5" fill="#6e3f22"/>'),
  funghi: artRaw('<path d="M128 118h40l-6 22h-28z" fill="#9a6a3a"/><path d="M134 112a7 6 0 0 1 14 0zM148 110a8 7 0 0 1 16 0z" fill="#b5482f"/><path d="M140 112v6M156 110v8" stroke="#f3e8d4" stroke-width="3"/>'),
  erbe: artRaw('<path d="M146 130c-10-20-12-36-6-48M148 130c0-22 4-36 12-46M150 130c8-16 18-26 26-28" stroke="#5f8a45" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="140" cy="82" r="4" fill="#a68ad0"/><circle cx="160" cy="84" r="4" fill="#f2c55e"/><circle cx="176" cy="102" r="4" fill="#a68ad0"/>'),
  riso: artRaw('<path d="M140 134c-4-18-10-30-18-36M146 134c0-20 2-34 6-42M152 134c4-16 12-26 20-30" stroke="#6f9a3a" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  piccozza: artRaw('<path d="m140 168 14-104" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/><path d="M142 66c8-8 22-8 28 0" stroke="#8d96a0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="62" cy="124" r="13" fill="none" stroke="#c9974c" stroke-width="5"/>'),
  ruota: artRaw('<circle cx="152" cy="120" r="22" fill="none" stroke="#7a5230" stroke-width="5"/><path d="M152 98v44M130 120h44M137 105l30 30M167 105l-30 30" stroke="#7a5230" stroke-width="3"/><circle cx="152" cy="120" r="4" fill="#4b3220"/>'),
  botte: artRaw('<rect x="130" y="100" width="36" height="44" rx="10" fill="#9a6a3a"/><path d="M130 112h36M130 132h36" stroke="#4b3220" stroke-width="3"/>'),
  squadra: artRaw('<path d="M134 74v58h46v-10h-36V74z" fill="#c9a24f"/><path d="M134 132h46" stroke="#8a6418" stroke-width="1.5"/>'),
  coltello: artRaw('<path d="m146 126 18-30" stroke="#9aa3ad" stroke-width="5" stroke-linecap="round"/><path d="m142 132 6-10" stroke="#4b3220" stroke-width="6" stroke-linecap="round"/>'),
  torcia: artRaw('<path d="M148 170V84" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/><path d="M148 86c-12-8-10-22 0-34 2 10 12 12 10 24-2 8-6 10-10 10z" fill="#e8742f"/><path d="M148 82c-5-4-4-10 0-16 2 6 6 8 4 12z" fill="#f6d77c"/>'),
  alabarda: artRaw('<path d="M150 170V18" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M150 40c16 0 24 10 24 22-8-6-16-8-24-8zM150 18l-4 14h8z" fill="#8d96a0"/>'),
  spada: artRaw('<path d="M150 128V40" stroke="#c3cad1" stroke-width="6" stroke-linecap="round"/><path d="M138 128h24" stroke="#c9a24f" stroke-width="5" stroke-linecap="round"/><path d="M150 130v16" stroke="#4b3220" stroke-width="6" stroke-linecap="round"/>'),
  arco: artRaw('<path d="M160 40c-26 30-26 90 0 120" stroke="#7a5230" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M160 40v120" stroke="#e8e0cc" stroke-width="1.5"/>'),
  laccio: artRaw('<path d="M146 126c10 6 26 4 30-8 4-14-10-22-20-14" stroke="#c9a46a" stroke-width="3" fill="none"/><path d="M174 150c-4-6-12-6-14 0 4 4 10 4 14 0z" fill="#8a6a4a"/>'),
  bilancia: artRaw('<path d="M150 74v56M128 80h44" stroke="#c9a24f" stroke-width="3.5" stroke-linecap="round"/><path d="m128 80-8 20h16zM172 80l-8 20h16z" fill="none" stroke="#c9a24f" stroke-width="2"/><path d="M120 100h16M164 100h16" stroke="#c9a24f" stroke-width="4" stroke-linecap="round"/>'),
  anello: artRaw('<circle cx="152" cy="108" r="9" fill="none" stroke="#e0b44a" stroke-width="4"/><path d="m148 98 4-6 4 6z" fill="#7fc3e0"/>'),
  borsa: artRaw('<path d="M136 104c-6 10-8 26-2 36h28c6-10 4-26-2-36z" fill="#8a6a3a"/><path d="M138 104h20" stroke="#4b3220" stroke-width="4" stroke-linecap="round"/><circle cx="164" cy="140" r="6" fill="#e0b44a" stroke="#8a6418" stroke-width="1.5"/>'),
  sacco: artRaw('<path d="M128 112c-4 14-2 28 6 34h28c8-6 10-20 6-34-6-8-34-8-40 0z" fill="#c9b48a"/><path d="M134 108c6-6 22-6 28 0" stroke="#8a6a3a" stroke-width="3" fill="none"/>'),
  fagotto: artRaw('<path d="M150 60c0-20 26-24 30-6 4 16-10 26-24 22z" fill="#9c6b4a"/><path d="M148 170 166 52" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/>'),
  conchiglia: artRaw('<path d="M148 30v140" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M136 48c0-14 24-14 24 0l-12 14z" fill="#f2e2c4" stroke="#b39a6a" stroke-width="1.5"/>'),
  lettera: artRaw('<rect x="132" y="102" width="32" height="24" rx="2" fill="#fbf2dc" stroke="#b39a6a" stroke-width="1.5"/><path d="m132 104 16 12 16-12" stroke="#b39a6a" stroke-width="1.5" fill="none"/><circle cx="148" cy="118" r="4" fill="#b5482f"/>'),
  liuto: artRaw('<ellipse cx="146" cy="126" rx="16" ry="20" fill="#b07a3e"/><circle cx="146" cy="128" r="5" fill="#4b3220"/><path d="m154 110 22-40" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/>'),
  penna: artRaw('<rect x="128" y="104" width="36" height="28" rx="2" fill="#fbf2dc" stroke="#b39a6a" stroke-width="1.5"/><path d="M134 114h24M134 122h18" stroke="#b39a6a" stroke-width="1.5"/><path d="M156 112c8-18 16-28 26-34-4 14-12 26-24 36z" fill="#f4f1ea" stroke="#9a948a" stroke-width="1"/>'),
  mappa: artRaw('<path d="m122 100 16-6 16 6 18-6v38l-18 6-16-6-16 6z" fill="#f2e2c4" stroke="#b39a6a" stroke-width="1.5"/><path d="M128 120c8-6 14 4 22-4s14 2 18-4" stroke="#b5482f" stroke-width="1.5" fill="none" stroke-dasharray="3 3"/>'),
  libro: artRaw('<rect x="130" y="102" width="34" height="34" rx="3" fill="#7a3b2e"/><rect x="134" y="106" width="26" height="26" rx="1" fill="#fbf2dc"/><path d="M138 114h18M138 120h18M138 126h12" stroke="#b39a6a" stroke-width="1.5"/>'),
  neonato: artRaw('<path d="M96 132c6-12 40-14 50-2 6 8-2 18-14 18H108c-10 0-16-8-12-16z" fill="#f4efe4" stroke="#c9bfa8" stroke-width="1.5"/><circle cx="104" cy="132" r="10" fill="#f1c9a5"/><path d="M99 132c2 1 4 1 6 0M106 132c2 1 4 1 6 0" stroke="#7a4a3a" stroke-width="1.3" fill="none"/><path d="M96 128c2-10 16-10 18 0" fill="#f4efe4"/><path d="M116 138h22M116 144h18" stroke="#c9bfa8" stroke-width="1.5"/>'),
  nessuno: '',
};

// ---------- Animali e oggetti di sfondo, in basso a sinistra
const BESIDE = {
  pecora: '<g transform="translate(14 112)"><circle cx="14" cy="18" r="11" fill="#fbf8f0"/><circle cx="28" cy="16" r="12" fill="#fbf8f0"/><circle cx="40" cy="20" r="10" fill="#fbf8f0"/><ellipse cx="6" cy="16" rx="7" ry="6" fill="#3a3330"/><path d="M18 28v10M34 28v10" stroke="#3a3330" stroke-width="3"/></g>',
  capra: '<g transform="translate(10 108)"><ellipse cx="30" cy="22" rx="20" ry="11" fill="#fbf8f0" stroke="#6b5a44" stroke-width="1.5"/><circle cx="8" cy="12" r="7" fill="#fbf8f0" stroke="#6b5a44" stroke-width="1.5"/><path d="M6 6c-2-8 4-10 6-10M10 6c2-8 8-8 10-6" stroke="#5a4a36" stroke-width="2.5" fill="none"/><path d="M18 30v12M42 30v12" stroke="#5a4a36" stroke-width="3"/><path d="M4 18v6" stroke="#e8e0cc" stroke-width="3"/></g>',
  maiale: '<g transform="translate(10 116)"><ellipse cx="30" cy="20" rx="22" ry="14" fill="#efb2a4"/><ellipse cx="8" cy="20" rx="6" ry="5" fill="#e49786"/><circle cx="14" cy="14" r="1.6" fill="#3a3330"/><path d="M20 32v8M40 32v8" stroke="#c9786a" stroke-width="4"/><path d="M14 8l-3-6 7 2z" fill="#e49786"/></g>',
  mucca: '<g transform="translate(6 108)"><ellipse cx="34" cy="24" rx="24" ry="14" fill="#fbf8f0"/><ellipse cx="38" cy="20" rx="8" ry="6" fill="#4b3a2e"/><ellipse cx="8" cy="18" rx="9" ry="8" fill="#fbf8f0"/><path d="M2 10 0 4M14 10l2-6" stroke="#c9b48a" stroke-width="2.5"/><path d="M20 36v8M48 36v8" stroke="#4b3a2e" stroke-width="3.5"/></g>',
  carbonaia: '<g transform="translate(8 108)"><path d="M0 44c6-30 46-30 52 0z" fill="#5a4a3e"/><path d="M26 16c-6-8 6-12 0-20M34 18c-6-8 6-12 0-20" stroke="#9a948a" stroke-width="3" fill="none" stroke-linecap="round"/></g>',
  pietre: '<g transform="translate(10 128)"><path d="M0 30 8 10l18-6 12 14-4 12z" fill="#a49577"/><path d="m30 30 8-14 14 2 4 12z" fill="#c8bd9f"/></g>',
  barca: '<g transform="translate(0 124)"><path d="M2 20h56l-10 14H12z" fill="#7a5230"/><path d="M0 40c10-4 20 4 30 0s20 4 30 0" stroke="#7fb3cf" stroke-width="3" fill="none"/></g>',
  monete: '<g transform="translate(16 132)"><ellipse cx="20" cy="24" rx="16" ry="5" fill="#d9a43a"/><ellipse cx="20" cy="18" rx="16" ry="5" fill="#e8bd55"/><ellipse cx="20" cy="12" rx="16" ry="5" fill="#f2cf6e" stroke="#8a6418" stroke-width="1"/></g>',
  nessuno: '',
};

// ---------- Copricapi (disegnati sopra la testa: centro 100,70)
const HATS = {
  nessuno: () => '',
  berretto: (c) => `<path d="M82 64c2-18 34-18 36 0z" fill="${c}"/><path d="M80 64h40" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
  tesa: (c) => `<ellipse cx="100" cy="60" rx="31" ry="6" fill="${c}"/><path d="M86 60c0-18 28-18 28 0z" fill="${c}"/><path d="M86 56h28" stroke="#00000033" stroke-width="3"/>`,
  paglia: (c) => `<ellipse cx="100" cy="60" rx="33" ry="7" fill="${c}"/><path d="M86 60c0-16 28-16 28 0z" fill="${c}"/><path d="M86 56h28" stroke="#b5482f" stroke-width="3"/>`,
  fazzoletto: (c) => `<path d="M80 76c-4-28 44-28 40 0-4-12-36-12-40 0z" fill="${c}"/><path d="m116 70 10 6-8 4z" fill="${c}"/>`,
  cappuccio: (c) => `<path d="M74 100c-6-50 58-50 52 0-6-26-46-26-52 0z" fill="${c}"/>`,
  elmo: () => `<ellipse cx="100" cy="62" rx="28" ry="5" fill="#9aa3ad"/><path d="M84 62c0-20 32-20 32 0z" fill="#b8c0c8"/><path d="M100 40v22" stroke="#8d96a0" stroke-width="3"/>`,
  piuma: (c) => `<ellipse cx="100" cy="60" rx="30" ry="6" fill="${c}"/><path d="M86 60c0-16 28-16 28 0z" fill="${c}"/><path d="M110 50c10-14 26-16 32-12-10 2-20 8-26 16z" fill="#f4efe4"/>`,
  basco: (c) => `<ellipse cx="103" cy="56" rx="20" ry="8" fill="${c}" transform="rotate(-8 103 56)"/>`,
  pelliccia: (c) => `<rect x="82" y="46" width="36" height="18" rx="8" fill="${c}"/><path d="M84 62h32" stroke="#00000022" stroke-width="3"/>`,
};

// ---------- Schede: [sfondo, pelle, capelli, barba, cappello, colore cappello, abito, grembiule, attrezzo, accanto]
const SHEET = {
  Pastore: [1, 0, 'grigio', true, 'tesa', '#6b4a2f', '#7d6a4f', false, 'bastone', 'pecora'],
  Vignaiolo: [2, 1, 'castano', false, 'paglia', '#e3c27a', '#a4554a', true, 'uva', 'nessuno'],
  Taglialegna: [3, 0, 'rosso', true, 'berretto', '#8a3b2e', '#6f8a4a', false, 'ascia', 'nessuno'],
  Contadino: [4, 1, 'castano', false, 'paglia', '#e3c27a', '#c99a4a', false, 'forcone', 'nessuno'],
  Capraio: [1, 2, 'nero', false, 'berretto', '#5a4a36', '#8a6a4a', false, 'bastone', 'capra'],
  Porcaro: [3, 0, 'biondo', false, 'nessuno', '', '#9a7a52', true, 'bastone', 'maiale'],
  Spaccapietre: [1, 1, 'nero', true, 'berretto', '#6b6560', '#7a7268', false, 'piccone', 'pietre'],
  Vasaio: [2, 0, 'castano', false, 'nessuno', '', '#b5794a', true, 'vaso', 'nessuno'],
  Boscaiolo: [3, 1, 'castano', true, 'pelliccia', '#6b4423', '#4f6f3a', false, 'ascia', 'nessuno'],
  Mietitore: [4, 2, 'nero', false, 'paglia', '#e3c27a', '#d8b06a', false, 'falce', 'nessuno'],
  Casaro: [1, 0, 'grigio', true, 'berretto', '#c9b48a', '#f0ead8', true, 'formaggio', 'nessuno'],
  Cacciatore: [1, 1, 'castano', true, 'piuma', '#4f6f3a', '#6b5a3a', false, 'arco', 'nessuno'],
  Mandriano: [4, 0, 'biondo', false, 'tesa', '#7a5230', '#8a6a4a', false, 'bastone', 'mucca'],
  Castagnaro: [2, 1, 'castano', false, 'berretto', '#7a3b2e', '#8a6a3a', false, 'castagne', 'nessuno'],
  Viandante: ['J', 0, 'castano', true, 'tesa', '#5a4a36', '#6b7a8a', false, 'fagotto', 'nessuno'],
  Ambulante: [2, 2, 'nero', false, 'tesa', '#9c4a2a', '#c99a4a', false, 'sacco', 'nessuno'],
  Erborista: [3, 0, 'grigio', false, 'fazzoletto', '#6f8a4a', '#a68ad0', true, 'erbe', 'nessuno'],
  'Guida alpina': [1, 0, 'rosso', true, 'pelliccia', '#9c4a2a', '#b5482f', false, 'piccozza', 'nessuno'],
  Raccoglitrice: [3, 1, 'castano', false, 'fazzoletto', '#c0663a', '#7d6a4f', true, 'funghi', 'nessuno'],
  Pellegrino: ['J', 1, 'grigio', true, 'tesa', '#4b3a2e', '#7a6a58', false, 'conchiglia', 'nessuno'],
  Mondina: [4, 0, 'nero', false, 'fazzoletto', '#f4efe4', '#d8c6a0', false, 'riso', 'nessuno'],
  Carbonaio: [3, 2, 'nero', true, 'berretto', '#3a3330', '#4b4a48', false, 'pala', 'carbonaia'],
  Carrettiere: [2, 1, 'castano', true, 'tesa', '#6b4a2f', '#5a6b7a', false, 'ruota', 'nessuno'],
  Contrabbandiere: [1, 2, 'nero', true, 'cappuccio', '#3a3330', '#4b4a48', false, 'botte', 'nessuno'],
  Capomastro: [4, 0, 'grigio', true, 'basco', '#5a4a36', '#8a7a68', true, 'squadra', 'nessuno'],
  Brigante: [2, 1, 'nero', true, 'cappuccio', '#5a2a22', '#3a3330', false, 'coltello', 'nessuno'],
  Predone: [4, 2, 'rosso', true, 'berretto', '#3a3330', '#6b2a22', false, 'torcia', 'nessuno'],
  Lanzichenecchi: [3, 0, 'biondo', true, 'elmo', '', '#b5482f', false, 'alabarda', 'nessuno'],
  'Capitano di ventura': [4, 1, 'castano', true, 'piuma', '#7a3b2e', '#3a4b7a', false, 'spada', 'nessuno'],
  Orafo: [2, 0, 'castano', false, 'basco', '#6b2a4a', '#7a5a8a', true, 'anello', 'nessuno'],
  Rigattiere: [1, 1, 'grigio', true, 'tesa', '#6b6560', '#8a7a52', false, 'sacco', 'nessuno'],
  Dissodatore: [3, 2, 'castano', false, 'paglia', '#d8b06a', '#8a6a4a', false, 'zappa', 'nessuno'],
  Messaggero: ['S', 0, 'biondo', false, 'berretto', '#3a4b7a', '#5a6bb0', false, 'lettera', 'nessuno'],
  Cantastorie: ['S', 1, 'rosso', true, 'piuma', '#6b2a4a', '#c0663a', false, 'liuto', 'nessuno'],
  Notaio: ['S', 0, 'grigio', false, 'basco', '#2b2118', '#2b2b38', false, 'penna', 'nessuno'],
  Traghettatore: ['S', 2, 'grigio', true, 'berretto', '#3a4b5a', '#5a6b7a', false, 'bastone', 'barca'],
  Bracconiere: ['S', 1, 'castano', true, 'cappuccio', '#4f5f3a', '#5a6a3a', false, 'laccio', 'nessuno'],
  Cartografo: ['S', 0, 'castano', true, 'basco', '#5a4a36', '#7a6a58', false, 'mappa', 'nessuno'],
  Esattore: ['S', 1, 'nero', false, 'basco', '#2b2118', '#6b2a22', false, 'libro', 'monete'],
  Levatrice: ['S', 1, 'castano', false, 'fazzoletto', '#f4efe4', '#8a9ab0', true, 'neonato', 'nessuno'],
  Cambiavalute: ['S', 2, 'nero', true, 'basco', '#3a2a18', '#4a3a6a', false, 'bilancia', 'monete'],
  Mercante: ['S', 0, 'castano', true, 'tesa', '#7a3b2e', '#a4554a', false, 'borsa', 'nessuno'],
  Spia: ['S', 1, 'nero', false, 'cappuccio', '#2b2b38', '#3a3a48', false, 'lettera', 'nessuno'],
  Sabotatore: ['X', 0, 'nero', false, 'cappuccio', '#3a3540', '#4a4550', false, 'coltello', 'nessuno'],
};

function figure([, skinI, hair, beard, hat, hatColor, cloth, apron, prop]) {
  const skin = PAL.skin[skinI];
  const hairC = PAL.hair[hair];
  return [
    `<path d="M60 170c2-42 16-66 40-68 24 2 38 26 40 68z" fill="${cloth}"/>`,
    apron ? '<path d="M84 120h32l4 50H80z" fill="#efe6d2" opacity=".92"/>' : '',
    `<path d="M92 104 100 116l8-12" fill="${skin}"/>`,
    `<rect x="93" y="84" width="14" height="20" rx="4" fill="${skin}"/>`,
    hat === 'cappuccio' ? `<path d="M72 104c-8-58 64-58 56 0z" fill="${hatColor}"/>` : `<path d="M82 74c-2-22 38-22 36 0-4-10-32-10-36 0z" fill="${hairC}"/>`,
    `<circle cx="100" cy="72" r="18" fill="${skin}"/>`,
    `<path d="M82 70c0-18 36-18 36 0-6-8-30-8-36 0z" fill="${hairC}"/>`,
    beard ? `<path d="M84 76c2 22 30 22 32 0-6 8-26 8-32 0z" fill="${hairC}"/>` : '<path d="M95 81c3 2 7 2 10 0" stroke="#7a4a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    '<circle cx="93.5" cy="71" r="1.9" fill="#2b2118"/><circle cx="106.5" cy="71" r="1.9" fill="#2b2118"/>',
    hat === 'cappuccio' ? `<path d="M80 72c-2-26 42-26 40 0-6-14-34-14-40 0z" fill="${hatColor}"/>` : HATS[hat](hatColor),
    PROPS[prop] || '',
    `<path d="M128 112c8 4 14 10 18 14" stroke="${cloth}" stroke-width="12" stroke-linecap="round"/>`,
    `<circle cx="146" cy="126" r="7" fill="${skin}"/>`,
  ].join('');
}

/** SVG del ritratto per il nome della carta; terreno di riserva per gli abitanti senza scheda. */
function portraitSvg(name, fallbackTerrain = 'S') {
  const sheet = SHEET[name];
  if (!sheet) return BG[fallbackTerrain] || BG.S;
  return `${BG[sheet[0]]}${BESIDE[sheet[9]] || ''}${figure(sheet)}`;
}

// Disegno condiviso tra app e print & play: faccia delle carte, icone degli effetti, pedine.

// ---------- Icone degli effetti (tratti, colore del testo)
const FX_ICONS = {
  PESCA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 8v8M6 12h8M19 9v8m-2.5-2.5L19 17l2.5-2.5',
  ELIMINA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 9l6 6M13 9l-6 6',
  RICAMBIO: 'M4.5 11a7.5 7.5 0 0 1 13-4.5M19.5 13a7.5 7.5 0 0 1-13 4.5M18 3v4h-4M6 21v-4h4',
  RIMUOVI: 'M10 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5 20l2-9h6l2 9zM16 6h6',
  RINFORZA: 'M10 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM5 20l2-9h6l2 9zM19 3v6M16 6h6',
  MUOVI: 'M8 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 20l2-9h6l2 9zM15 12h7m-3-3 3 3-3 3',
  ASSEDIO: 'M3 11l9-7 9 7v9H3zM12 8l-2 4 3 2-2 5',
  FONDAZIONE: 'M3 11l9-7 9 7v9H3zM12 10v7M8.5 13.5h7',
  ORO: 'M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9zM12 8v8',
  SABOTA: 'M6 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 7v6M10 16v.5M18 6l4 4m0-4-4 4',
  CARTOGRAFO: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  TRIBUTO: 'M5 7c0-1.7 3-3 7-3s7 1.3 7 3-3 3-7 3-7-1.3-7-3zM5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5',
};
const fxKind = (code) => code.replace(/\d+$/, '');
const fxIcon = (code) => `<svg class="fx" viewBox="0 0 24 24" aria-hidden="true"><path d="${FX_ICONS[fxKind(code)] || FX_ICONS.PESCA}"/></svg>`;

// ---------- Faccia della carta: costo, nome e icone, illustrazione, effetto, monete
const ICON_PATHS = {
  1: 'M2 20 9 7l4 6 2-3 7 10z',
  2: 'M2 19c3-7 7-9 10-9s7 2 10 9z',
  3: 'M12 2 5 12h4l-4 6h6v4h2v-4h6l-4-6h4z',
  4: 'M11 22V11h2v11zM12 2c2.2 2.2 2.2 5.3 0 7.5-2.2-2.2-2.2-5.3 0-7.5zM7.2 6.2c2.6.9 3.8 4 3 6.6-2.6-.9-3.8-4-3-6.6zm9.6 0c.8 2.6-.4 5.7-3 6.6-.8-2.6.4-5.7 3-6.6z',
  J: 'm12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.6z',
};
function cardFace(key, { costLabel = null } = {}) {
  const data = CARDS[key];
  const groups = Object.entries(data.icons);
  const tiles = groups.map(([t, n], gi) => `${gi ? '<span class="tc-sep">/</span>' : ''}${Array.from({ length: n }, () =>
    `<span class="tc-tile tt${t}"><svg viewBox="0 0 24 24" role="img" aria-label="${TERRAINS[t].name}"><path d="${ICON_PATHS[t]}"/></svg></span>`).join('')}`).join('');
  const starter = key.startsWith('s') || key.startsWith('x');
  const cost = starter ? '<span class="tc-cost starter" title="Carta del mazzo iniziale" aria-label="Carta del mazzo iniziale"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="11" height="15" rx="2"/><rect x="4" y="6" width="11" height="15" rx="2"/></svg></span>'
    : `<span class="tc-cost" aria-label="Costo ${data.cost}">${costLabel ?? data.cost}</span>`;
  const art = data.type === 'Sabotatore' ? 'X' : groups.length ? groups[0][0] : 'S';
  const effects = data.effects.map((code) => `<span class="tc-line">${fxIcon(code)}<b>${EFFECTS[code]?.name || code}</b> ${EFFECTS[code]?.text || ''}</span>`).join('');
  const bottom = (data.bottom || []).map((code) => `<span class="tc-bfx" title="${EFFECTS[code]?.text || ''}">${fxIcon(code)}${EFFECTS[code]?.name || code}</span>`).join('');
  const coinDiscs = Array.from({ length: data.coins }, () => '<span class="tc-coin"></span>').join('');
  const coins = coinDiscs || bottom ? `${coinDiscs}${bottom}` : '<span class="tc-nocoin">nessuna moneta</span>';
  return `<span class="tc-inner">
    <span class="tc-head">${cost}<span class="tc-title"><span class="tc-name">${data.name}</span><span class="tc-icons">${tiles || `<span class="tc-special ${data.type === 'Sabotatore' ? 'junk' : ''}">${data.type}</span>`}</span></span></span>
    <span class="tc-art"><svg viewBox="0 32 200 138" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${data.name}">${portraitSvg(data.name, art)}</svg></span>
    ${effects ? `<span class="tc-effect">${effects}</span>` : ''}
    <span class="tc-coins ${bottom ? 'has-fx' : ''}" aria-label="Se la spendi: ${data.coins} monete${bottom ? ` e ${data.bottom.map((c) => EFFECTS[c]?.name).join(', ')}` : ''}">${coins}</span>
  </span>`;
}
const frameOf = (key) => { if (CARDS[key].type === 'Sabotatore') return 'K'; const g = Object.keys(CARDS[key].icons); return !g.length ? 'S' : g.length > 1 ? 'X' : g[0]; };

// ---------- Pedine
const SHAPES = {
  col: 'M12 1.5a3.3 3.3 0 0 1 3.3 3.3c0 1-.4 1.9-1.1 2.5 2.9.4 6 1.6 6.9 2.7.7.8.2 1.8-.8 1.8h-3.4l3 8.2c.3.9-.3 1.8-1.2 1.8h-3.6L12 17l-3.1 4.8H5.3c-.9 0-1.5-.9-1.2-1.8l3-8.2H3.7c-1 0-1.5-1-.8-1.8.9-1.1 4-2.3 6.9-2.7-.7-.6-1.1-1.5-1.1-2.5A3.3 3.3 0 0 1 12 1.5z',
  vil: 'M12 2.2 2 10.6c-.6.5-.2 1.4.5 1.4H4v9.2c0 .5.4.8.8.8H10v-5.4h4V22h5.2c.4 0 .8-.3.8-.8V12h1.5c.7 0 1.1-.9.5-1.4L18 7.2V3.8h-2.6v1.2z',
  city: 'M2 22V8.5h2.6V5.6h2.2v2.9h2.4V5.6h2.2v2.9h1.2V3h3v1.4h-1.6V5.6h2.2v2.9h2.4V5.6h2.2v2.9H22V22h-7.2v-4.6a2.8 2.8 0 0 0-5.6 0V22z',
};
const NAMES = { col: 'Colono', vil: 'Villaggio', city: 'Città' };
function pieceSvg(kind, p, extra = '') {
  return `<svg class="pawn ${kind} ${p === 0 ? 'ochre' : 'indigo'} ${extra}" viewBox="0 0 24 24" role="img" aria-label="${NAMES[kind]}"><path d="${SHAPES[kind]}"/></svg>`;
}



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
