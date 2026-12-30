// Ritratti degli abitanti: SVG piatti generati da una scheda per carta.
// Area 200×170: il soggetto sta nei due terzi alti, perché in basso può esserci il riquadro dell'effetto.

const PAL = {
  skin: ['#f1c9a5', '#d9a77f', '#a8714f'],
  hair: { nero: '#2b2118', castano: '#6b4423', biondo: '#c99a4a', grigio: '#9a948a', rosso: '#9c4a2a' },
};

const BG = {
  1: '<rect width="200" height="170" fill="#e3e5e8"/><path d="M0 110 34 56l24 30 30-50 40 58 22-20 50 48v48H0z" fill="#a4a8ad"/><path d="m88 36-11 17 7 4 4-6 6 5 6-4z" fill="#fff"/><path d="M0 170v-50l34-22 28 20 36-30 46 40 26-16 30 26v32z" fill="#7f8388"/>',
  2: '<rect width="200" height="170" fill="#f1e3cf"/><circle cx="168" cy="34" r="13" fill="#f3d98a"/><path d="M0 104c36-28 72-28 106-8s62 10 94-6v80H0z" fill="#c99a67"/><path d="M0 170v-44c44-24 84-22 120-6s56 6 80-4v54z" fill="#a2713f"/>',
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
  Garzone: ['S', 1, 'castano', false, 'berretto', '#8a6a4a', '#c9b48a', false, 'sacco', 'nessuno'],
  Nullafacente: ['S', 0, 'rosso', true, 'paglia', '#d8b978', '#9aa08c', false, 'nessuno', 'nessuno'],
  "Cercatore d'oro": ['S', 1, 'grigio', true, 'tesa', '#6b5a3a', '#8a6a3a', false, 'pala', 'monete'],
  Esploratore: ['J', 1, 'rosso', true, 'piuma', '#5a6b3a', '#7a5a3a', false, 'bastone', 'monete'],
  Pescatore: [0, 1, 'castano', true, 'tesa', '#4a6a7a', '#6b8a9a', false, 'laccio', 'barca'],
  Eremita: [1, 2, 'grigio', true, 'nessuno', '#6b5a44', '#8a7a5a', false, 'bastone', 'pietre'],
  Oste: [2, 1, 'castano', true, 'nessuno', '#7a3b2e', '#f0ead8', false, 'botte', 'nessuno'],
  'Mercante di legname': [3, 0, 'nero', true, 'tesa', '#5a4a36', '#7a6a4a', false, 'ascia', 'monete'],
  Fattore: [4, 1, 'biondo', true, 'paglia', '#8a6a3a', '#c9a45a', false, 'forcone', 'monete'],
  Tribuno: ['S', 2, 'nero', true, 'nessuno', '#7a2e2e', '#a4554a', false, 'lettera', 'nessuno'],
  Spia: ['S', 1, 'nero', false, 'cappuccio', '#2b2b38', '#3a3a48', false, 'lettera', 'nessuno'],
  Predone: ['S', 2, 'nero', true, 'cappuccio', '#3a3330', '#5a4a3e', false, 'spada', 'nessuno'],
  Ambulante: ['S', 1, 'castano', false, 'tesa', '#7a5a3a', '#9c7a5a', false, 'fagotto', 'nessuno'],
  Contrabbandiere: ['S', 1, 'nero', true, 'berretto', '#2e3a3a', '#4a5a5a', false, 'sacco', 'barca'],
  Robivecchi: ['S', 2, 'grigio', true, 'berretto', '#6b5a44', '#8a7a68', false, 'sacco', 'nessuno'],
  Bracciante: [4, 2, 'castano', false, 'fazzoletto', '#b05a3a', '#c9b48a', false, 'zappa', 'nessuno'],
  Muratore: ['S', 1, 'castano', true, 'berretto', '#8a8478', '#a49a8a', true, 'squadra', 'pietre'],
  Fondatore: ['S', 0, 'grigio', true, 'tesa', '#4a5a6a', '#6a7a8a', false, 'mappa', 'nessuno'],
  Sobillatore: ['S', 2, 'nero', true, 'cappuccio', '#5a2e2e', '#6b3a3a', false, 'torcia', 'nessuno'],
  Mulattiere: [1, 1, 'castano', true, 'tesa', '#6b5a44', '#8a6a4a', false, 'bastone', 'nessuno'],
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
export { portraitSvg };
