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
  lanterna: artRaw('<path d="M148 126V84" stroke="#4b4a48" stroke-width="4" stroke-linecap="round"/><path d="M138 84c0-14 20-14 20 0" stroke="#4b4a48" stroke-width="3" fill="none"/><circle cx="148" cy="98" r="22" fill="#f6d77c" opacity=".35"/><rect x="137" y="84" width="22" height="28" rx="4" fill="#f6d77c" stroke="#4b4a48" stroke-width="3"/><path d="M148 90c-6 8-6 14 0 16 6-2 6-8 0-16z" fill="#e8742f"/>'),
  ampolla: artRaw('<path d="M143 78h12v12c12 6 16 16 14 28-2 10-8 14-20 14s-18-4-20-14c-2-12 2-22 14-28z" fill="#9aa84a"/><path d="M133 108c10-4 22-4 33 0" stroke="#c9d27a" stroke-width="3" fill="none"/><rect x="142" y="72" width="14" height="8" rx="2" fill="#7a5230"/>'),
  covone: artRaw('<path d="M148 146c-6-26-16-46-26-58M148 146c-3-28-6-48-8-66M148 146c0-28 2-48 6-68M148 146c4-26 12-46 22-60" stroke="#c99a2a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#e3b341"><ellipse cx="121" cy="84" rx="4" ry="8" transform="rotate(-38 121 84)"/><ellipse cx="139" cy="75" rx="4" ry="8" transform="rotate(-10 139 75)"/><ellipse cx="155" cy="73" rx="4" ry="8" transform="rotate(10 155 73)"/><ellipse cx="172" cy="82" rx="4" ry="8" transform="rotate(38 172 82)"/></g><path d="M138 120h20" stroke="#b5482f" stroke-width="5" stroke-linecap="round"/>'),
  farina: artRaw('<path d="M130 100c-5 16-4 34 4 42h30c8-8 9-26 4-42z" fill="#f0ead8" stroke="#c9bfa8" stroke-width="1.5"/><path d="M134 100c4-8 26-8 30 0" fill="#fffdf7"/><path d="M130 101h38" stroke="#b39a6a" stroke-width="3" stroke-linecap="round"/><path d="M149 110v20M149 116l-6-5M149 116l6-5M149 124l-6-5M149 124l6-5" stroke="#c99a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>'),
  candeliere: artRaw('<path d="M150 134V84M132 84c0 16 36 16 36 0" stroke="#e0b44a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M138 136h24" stroke="#c9974c" stroke-width="6" stroke-linecap="round"/><path d="M132 82V68M150 82V62M168 82V68" stroke="#f4efe4" stroke-width="5"/><path d="M132 66c-3-5 0-8 0-10 3 4 3 7 0 10zM150 60c-3-5 0-8 0-10 3 4 3 7 0 10zM168 66c-3-5 0-8 0-10 3 4 3 7 0 10z" fill="#e8742f"/>'),
  stendardo: artRaw('<path d="M148 170V34" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M150 38h40l-9 15 9 15h-40z" fill="#b5482f"/><circle cx="165" cy="53" r="6" fill="#f2c55e"/><circle cx="148" cy="33" r="4" fill="#e0b44a"/>'),
  sfera: artRaw('<path d="M134 122h28l5 10h-38z" fill="#7a5230"/><circle cx="148" cy="104" r="19" fill="#a9c9e6"/><path d="M134 108c8-10 20 6 28-6" stroke="#7a63b0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="141" cy="96" r="4.5" fill="#fff" opacity=".85"/><path d="m170 74 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#f2c55e"/>'),
  stracci: artRaw('<path d="M148 170V50" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M128 52h46" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><path d="M128 54h12v26l-6-5-6 5z" fill="#b5482f"/><path d="M143 54h12v34l-6-5-6 5z" fill="#5a7a9a"/><path d="M160 54h13v24l-6-5-7 5z" fill="#c9a24f"/>'),
  ciotola: artRaw('<path d="M128 106h40c0 16-8 22-20 22s-20-6-20-22z" fill="#8a5a34"/><ellipse cx="148" cy="106" rx="20" ry="5" fill="#5a3a22"/><ellipse cx="143" cy="104" rx="7" ry="2.8" fill="#f2cf6e"/><ellipse cx="154" cy="105" rx="7" ry="2.8" fill="#e8bd55"/><circle cx="150" cy="88" r="5" fill="#f2cf6e" stroke="#8a6418" stroke-width="1.5"/>'),
  clessidra: artRaw('<path d="M137 80h24c0 16-9 18-9 23s9 7 9 23h-24c0-16 9-18 9-23s-9-7-9-23z" fill="#dcebf2"/><path d="M141 90h16c-2 6-6 8-8 11-2-3-6-5-8-11zM140 125c1-8 6-9 9-13 3 4 8 5 9 13z" fill="#e3b341"/><path d="M133 79h32M133 127h32" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/>'),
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
  carrello: '<g transform="translate(4 108)"><path d="M8 16c6-14 16-6 20-12 6 4 16 0 20 12z" fill="#3a3330"/><path d="M4 16h48l-6 24H10z" fill="#7a5230"/><path d="M5 23h45" stroke="#4b3220" stroke-width="3"/><circle cx="17" cy="44" r="6" fill="#4b4a48"/><circle cx="39" cy="44" r="6" fill="#4b4a48"/></g>',
  macina: '<g transform="translate(2 96)"><ellipse cx="30" cy="50" rx="28" ry="9" fill="#8d8577"/><circle cx="30" cy="28" r="21" fill="#b9b0a0" stroke="#8d8577" stroke-width="3"/><circle cx="30" cy="28" r="5" fill="#7a5230"/><path d="M30 12v7M30 37v7M14 28h7M39 28h7" stroke="#8d8577" stroke-width="2.5"/></g>',
  gallina: '<g transform="translate(12 118)"><path d="M6 14c4 18 34 20 38-6-10 6-16 2-22 0C18-2 4 2 6 14z" fill="#fbf8f0" stroke="#b39a6a" stroke-width="1.5"/><path d="M8 3c-2-6 3-7 4-3 2-4 6-1 4 2z" fill="#b5482f"/><path d="m5 9-6 2 6 3z" fill="#e3a23a"/><circle cx="11" cy="8" r="1.6" fill="#3a3330"/><path d="M20 27v9M28 27v9" stroke="#e3a23a" stroke-width="2.5"/></g>',
  mulino: '<g><path d="M26 170 32 84h26l6 86z" fill="#f0ead8"/><path d="M29 86c2-18 30-18 32 0z" fill="#9c4a2a"/><path d="M39 170v-20c0-8 12-8 12 0v20z" fill="#7a5230"/><g stroke="#7a5230" stroke-width="3" stroke-linecap="round"><path d="M45 88 18 58M45 88l30-27M45 88l27 30M45 88 15 115"/></g><path d="m18 58 9-6 18 22zM75 61l5 9-24 13zM72 118l-9 6-13-23zM15 115l-5-9 24-12z" fill="#fffdf7" stroke="#c9bfa8" stroke-width="1"/></g>',
  forziere: '<g transform="translate(4 104)"><path d="M4 22c0-20 48-20 48 0z" fill="#8a5a34"/><path d="M4 22h48v24H4z" fill="#7a4a2a"/><path d="M4 22h48" stroke="#e0b44a" stroke-width="4"/><path d="M14 10v36M42 10v36" stroke="#4b3220" stroke-width="3"/><rect x="23" y="18" width="10" height="12" rx="2" fill="#e0b44a"/></g>',
  capanna: '<g transform="translate(2 88)"><path d="M8 34h46v42H8z" fill="#c9974c"/><path d="M8 46h46M8 58h46" stroke="#a2713f" stroke-width="2"/><path d="M2 36 31 8l29 28z" fill="#8a3b2e"/><path d="M25 76V54h13v22z" fill="#4b3220"/></g>',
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
  tonsura: () => '<ellipse cx="100" cy="55" rx="11" ry="4.5" fill="#f1c9a5"/>',
  velo: (c) => `<path d="M80 76c-4-28 44-28 40 0-4-12-36-12-40 0z" fill="${c}"/><path d="M80 72c-6 14-6 26-10 36 8 0 14-6 14-14zM120 72c6 14 6 26 10 36-8 0-14-6-14-14z" fill="${c}"/><path d="M84 63c10-6 22-6 32 0" stroke="#f2c55e" stroke-width="3" stroke-dasharray="1 5" stroke-linecap="round" fill="none"/><circle cx="82" cy="84" r="3" fill="#e0b44a"/><circle cx="118" cy="84" r="3" fill="#e0b44a"/>`,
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
  // Mazzo v1.30: ritratti che mancavano
  Minatore: [1, 0, 'nero', true, 'elmo', '', '#5a5f6b', false, 'lanterna', 'carrello'],
  Frantoiano: [2, 2, 'grigio', false, 'fazzoletto', '#7a8a3a', '#b58a52', true, 'ampolla', 'macina'],
  Mezzadro: [4, 1, 'castano', true, 'tesa', '#8a6a3a', '#6f8a4a', false, 'covone', 'gallina'],
  Mugnaio: [4, 0, 'biondo', true, 'berretto', '#f4efe4', '#9ab0c0', true, 'farina', 'mulino'],
  Ricettatore: ['S', 1, 'castano', true, 'basco', '#4f3a5a', '#5f6a4a', false, 'candeliere', 'monete'],
  Reclutatore: ['S', 0, 'castano', true, 'piuma', '#2e4a6a', '#3a5a8a', false, 'stendardo', 'nessuno'],
  Indovina: ['S', 2, 'nero', false, 'velo', '#7a3f7a', '#4a3a7a', false, 'sfera', 'nessuno'],
  Banchiere: ['S', 0, 'grigio', true, 'basco', '#7a2e3a', '#2e3a5a', false, 'borsa', 'forziere'],
  Straccivendolo: ['S', 1, 'grigio', false, 'fazzoletto', '#9c6b4a', '#7a7058', false, 'stracci', 'nessuno'],
  'Frate elemosiniere': ['S', 0, 'castano', true, 'tonsura', '', '#7a5636', false, 'ciotola', 'nessuno'],
  Colono: ['S', 1, 'biondo', false, 'paglia', '#d8b06a', '#7a8f5a', false, 'zappa', 'capanna'],
  Usuraio: ['S', 0, 'grigio', false, 'tesa', '#2b2118', '#3a3a34', false, 'clessidra', 'monete'],
  Sabotatore: ['X', 0, 'nero', false, 'cappuccio', '#3a3540', '#4a4550', false, 'coltello', 'nessuno'],
};

// ---------- Luoghi e oggetti: carte senza un abitante
const SCENES = {
  'Biblioteca': `${BG.S}<path d="M6 40h68v130H6zM126 40h68v130h-68z" fill="#7a5230"/><path d="M11 45h58v125H11zM131 45h58v125h-58z" fill="#4b3220"/><path d="M14 50h6v24h-6z" fill="#8a3b2e"/><path d="M21 47h8v27h-8z" fill="#3a5a8a"/><path d="M30 53h5v21h-5z" fill="#8a3b2e"/><path d="M36 46h8v28h-8z" fill="#6f8a4a"/><path d="M45 51h5v23h-5z" fill="#5a4a7a"/><path d="M51 50h7v24h-7z" fill="#4a6a7a"/><path d="M59 53h6v21h-6z" fill="#6f8a4a"/><path d="M134 54h6v20h-6z" fill="#4a6a7a"/><path d="M141 50h7v24h-7z" fill="#3a5a8a"/><path d="M149 50h6v24h-6z" fill="#6f8a4a"/><path d="M156 53h7v21h-7z" fill="#4a6a7a"/><path d="M164 48h7v26h-7z" fill="#5a4a7a"/><path d="M172 52h6v22h-6z" fill="#3a5a8a"/><path d="M179 50h6v24h-6z" fill="#8a3b2e"/><path d="M10 74h60M130 74h60" stroke="#5a3a22" stroke-width="5"/><path d="M14 92h7v20h-7z" fill="#6f8a4a"/><path d="M22 84h7v28h-7z" fill="#3a5a8a"/><path d="M30 86h8v26h-8z" fill="#5a4a7a"/><path d="M39 86h7v26h-7z" fill="#c9a24f"/><path d="M47 89h6v23h-6z" fill="#6f8a4a"/><path d="M54 92h7v20h-7z" fill="#8a3b2e"/><path d="M134 85h5v27h-5z" fill="#b5794a"/><path d="M140 84h7v28h-7z" fill="#5a4a7a"/><path d="M148 87h8v25h-8z" fill="#3a5a8a"/><path d="M157 91h6v21h-6z" fill="#c9a24f"/><path d="M164 85h6v27h-6z" fill="#6f8a4a"/><path d="M171 87h6v25h-6z" fill="#c9a24f"/><path d="M178 84h7v28h-7z" fill="#3a5a8a"/><path d="M10 112h60M130 112h60" stroke="#5a3a22" stroke-width="5"/><path d="M14 129h7v21h-7z" fill="#4a6a7a"/><path d="M22 127h5v23h-5z" fill="#6f8a4a"/><path d="M28 129h6v21h-6z" fill="#6f8a4a"/><path d="M35 126h6v24h-6z" fill="#c9a24f"/><path d="M42 130h5v20h-5z" fill="#6f8a4a"/><path d="M48 126h5v24h-5z" fill="#b5794a"/><path d="M54 130h7v20h-7z" fill="#6f8a4a"/><path d="M134 125h7v25h-7z" fill="#3a5a8a"/><path d="M142 129h8v21h-8z" fill="#6f8a4a"/><path d="M151 123h6v27h-6z" fill="#6f8a4a"/><path d="M158 126h6v24h-6z" fill="#c9a24f"/><path d="M165 125h6v25h-6z" fill="#5a4a7a"/><path d="M172 125h5v25h-5z" fill="#8a3b2e"/><path d="M178 128h7v22h-7z" fill="#6f8a4a"/><path d="M10 150h60M130 150h60" stroke="#5a3a22" stroke-width="5"/><path d="M82 118V66c0-26 36-26 36 0v52z" fill="#bfe0ee" stroke="#8a7a94" stroke-width="4"/><path d="M100 47v71M82 82h36" stroke="#8a7a94" stroke-width="3"/><path d="M80 118h40l6 52H74z" fill="#8a5a34"/><path d="M100 112c-8-7-18-7-26-3v-14c8-4 18-4 26 3 8-7 18-7 26-3v14c-8-4-18-4-26 3z" fill="#fbf2dc" stroke="#b39a6a" stroke-width="1.5"/><path d="M100 98v14" stroke="#b39a6a" stroke-width="1.5"/>`,
  'Tesoreria': `<rect width="200" height="170" fill="#8a8494"/><path d="M0 60h200M0 90h200M0 120h200M40 32v28M110 32v28M170 32v28M20 60v30M80 60v30M150 60v30" stroke="#7a7486" stroke-width="2.5"/><path d="M40 170V84c0-60 120-60 120 0v86z" fill="#5a5466"/><path d="M56 78c0-30 88-30 88 0z" fill="#8a5a34"/><path d="M56 78c0-30 88-30 88 0" stroke="#e0b44a" stroke-width="4" fill="none"/><g fill="#f2cf6e" stroke="#8a6418" stroke-width="1"><circle cx="72" cy="88" r="8"/><circle cx="88" cy="83" r="9"/><circle cx="105" cy="81" r="9"/><circle cx="121" cy="84" r="9"/><circle cx="134" cy="89" r="7"/><circle cx="98" cy="91" r="8"/><circle cx="114" cy="92" r="8"/><circle cx="80" cy="94" r="7"/></g><path d="M54 94h92v46H54z" fill="#7a4a2a"/><path d="M54 97h92" stroke="#e0b44a" stroke-width="6"/><path d="M70 94v46M130 94v46" stroke="#4b3220" stroke-width="5"/><rect x="92" y="94" width="16" height="17" rx="3" fill="#e0b44a"/><circle cx="100" cy="102" r="3" fill="#4b3220"/><ellipse cx="34" cy="150" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="34" cy="144" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="34" cy="138" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="34" cy="132" rx="15" ry="5" fill="#f2cf6e" stroke="#8a6418" stroke-width="1"/><ellipse cx="168" cy="150" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="168" cy="144" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="168" cy="138" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="168" cy="132" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="168" cy="126" rx="15" ry="5" fill="#f2cf6e" stroke="#8a6418" stroke-width="1"/>`,
  'Torri di confine': `${BG[2]}<path d="M56 106h92v64H56z" fill="#b9b0a0"/><path d="M56 98h12v10H56zM78 98h12v10H78zM100 98h12v10h-12zM122 98h12v10h-12z" fill="#a49a8a"/><path d="M88 170v-32c0-16 26-16 26 0v32z" fill="#5a3a22"/><path d="M28 70h34v100h-34z" fill="#c8bfae"/><path d="M25 70h40v9h-40zM25.0 61h8.0v10h-8.0zM41.0 61h8.0v10h-8.0zM57.0 61h8.0v10h-8.0z" fill="#a49a8a"/><path d="M41.0 100c0-7 8-7 8 0v12h-8z" fill="#4b4a48"/><path d="M45.0 64V38" stroke="#7a5230" stroke-width="3"/><path d="M45.0 38l20 7-20 7z" fill="#b5482f"/><path d="M138 70h34v100h-34z" fill="#c8bfae"/><path d="M135 70h40v9h-40zM135.0 61h8.0v10h-8.0zM151.0 61h8.0v10h-8.0zM167.0 61h8.0v10h-8.0z" fill="#a49a8a"/><path d="M151.0 100c0-7 8-7 8 0v12h-8z" fill="#4b4a48"/><path d="M155.0 64V38" stroke="#7a5230" stroke-width="3"/><path d="M155.0 38l20 7-20 7z" fill="#3a5a8a"/>`,
  'Cittadelle': `${BG[1]}<path d="M0 170v-44h200v44z" fill="#a8c385"/><path d="M14 94h38v76h-38z" fill="#c8bfae"/><path d="M11 94h44v9h-44zM11.0 85h8.8v10h-8.8zM28.6 85h8.8v10h-8.8zM46.2 85h8.8v10h-8.8z" fill="#a49a8a"/><path d="M29.0 124c0-7 8-7 8 0v12h-8z" fill="#4b4a48"/><path d="M33.0 88V62" stroke="#7a5230" stroke-width="3"/><path d="M33.0 62l20 7-20 7z" fill="#b5482f"/><path d="M148 94h38v76h-38z" fill="#c8bfae"/><path d="M145 94h44v9h-44zM145.0 85h8.8v10h-8.8zM162.6 85h8.8v10h-8.8zM180.2 85h8.8v10h-8.8z" fill="#a49a8a"/><path d="M163.0 124c0-7 8-7 8 0v12h-8z" fill="#4b4a48"/><path d="M167.0 88V62" stroke="#7a5230" stroke-width="3"/><path d="M167.0 62l20 7-20 7z" fill="#b5482f"/><path d="M62 100h76v70H62z" fill="#b9b0a0"/><path d="M82 68h36v102h-36z" fill="#d6cebd"/><path d="M79 68h42v9h-42zM79.0 59h8.4v10h-8.4zM95.8 59h8.4v10h-8.4zM112.6 59h8.4v10h-8.4z" fill="#b0a695"/><path d="M96.0 98c0-7 8-7 8 0v12h-8z" fill="#4b4a48"/><path d="M100.0 62V36" stroke="#7a5230" stroke-width="3"/><path d="M100.0 36l20 7-20 7z" fill="#b5482f"/><path d="M59 96h10v10H59zM131 96h10v10h-10z" fill="#a49a8a"/>`,
  'Zecca': `${BG.S}<path d="M58 40h84v14H58z" fill="#7a5230"/><path d="M64 54h10v80H64zM126 54h10v80h-10z" fill="#8a5a34"/><path d="M94 36h12v50H94z" fill="#8d96a0"/><path d="M94 44l12 5M94 54l12 5M94 64l12 5" stroke="#5f6770" stroke-width="2.5"/><path d="M62 38h76" stroke="#4b4a48" stroke-width="6" stroke-linecap="round"/><circle cx="62" cy="38" r="7" fill="#4b4a48"/><circle cx="138" cy="38" r="7" fill="#4b4a48"/><path d="M84 84h32v12H84z" fill="#4b4a48"/><circle cx="100" cy="106" r="11" fill="#f2cf6e" stroke="#8a6418" stroke-width="2"/><path d="m100 99 2 5 5 .4-4 3.4 1.300 5-4.300-2.700-4.300 2.700 1.300-5-4-3.400 5-.4z" fill="#c9974c"/><path d="M50 118h100v52H50z" fill="#6b4a2f"/><path d="M46 118h108" stroke="#4b3220" stroke-width="6" stroke-linecap="round"/><ellipse cx="30" cy="132" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="30" cy="126" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="30" cy="120" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="30" cy="114" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="30" cy="108" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="30" cy="102" rx="15" ry="5" fill="#f2cf6e" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="132" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="126" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="120" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="114" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="108" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="102" rx="15" ry="5" fill="#d9a43a" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="96" rx="15" ry="5" fill="#e8bd55" stroke="#8a6418" stroke-width="1"/><ellipse cx="172" cy="90" rx="15" ry="5" fill="#f2cf6e" stroke="#8a6418" stroke-width="1"/>`,
  'Trono': `<rect width="200" height="170" fill="#e9dfee"/><path d="M0 32h52c0 50-14 90-52 104zM200 32h-52c0 50 14 90 52 104z" fill="#8a2e3a"/><path d="M14 32c0 44-4 76-14 92M34 32c0 42-8 72-24 94M186 32c0 44 4 76 14 92M166 32c0 42 8 72 24 94" stroke="#6b2230" stroke-width="3" fill="none"/><path d="M0 170v-32h200v32z" fill="#c9bcdf"/><path d="M36 138h128v12H36zM22 150h156v20H22z" fill="#b5a6cf"/><path d="M70 126V66c0-30 60-30 60 0v60z" fill="#e0b44a"/><path d="M78 122V70c0-20 44-20 44 0v52z" fill="#b5404e"/><path d="M84 52 80 36l11 7 9-12 9 12 11-7-4 16z" fill="#f2cf6e" stroke="#8a6418" stroke-width="1.5"/><circle cx="100" cy="46" r="3" fill="#b5404e"/><g fill="#8a2e3a"><circle cx="90" cy="78" r="2"/><circle cx="110" cy="78" r="2"/><circle cx="100" cy="88" r="2"/></g><path d="M66 108h68v14H66z" fill="#cc5562"/><path d="M58 98h14v40H58zM128 98h14v40h-14z" fill="#c9974c"/><circle cx="65" cy="96" r="8" fill="#f2cf6e"/><circle cx="135" cy="96" r="8" fill="#f2cf6e"/>`,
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
  if (SCENES[name]) return SCENES[name];
  if (!sheet) return BG[fallbackTerrain] || BG.S;
  return `${BG[sheet[0]]}${BESIDE[sheet[9]] || ''}${figure(sheet)}`;
}
export { portraitSvg };
