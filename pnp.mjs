// Genera il print & play: pnp.html (A4, con plancia su 2 fogli) e pnp-plancia-a3.html.
// Uso: node pnp.mjs  → poi apri i file in Chrome e stampa in PDF al 100%, senza margini.
import fs from 'node:fs';
import { GRID, TERRAINS, CARDS, STARTER_KEYS, MARKET_KEYS, JUNK_KEY, OBJECTIVES, EFFECTS, PLAYER_NAMES, RESERVE } from './engine.mjs';
import { cardFace, frameOf, pieceSvg, fxIcon } from './card-face.mjs';

const VERSION = 'Regole v0.6 · Mazzo v1.5';
// Preferenze di produzione: le carte si imbustano, quindi niente retro; pedine e monete le procura l'autore.
const WITH_BACKS = process.argv.includes('--retro');
const WITH_TOKENS = process.argv.includes('--segnalini');
const CLASS = { 0: 'lake', 1: 'mountain', 2: 'hill', 3: 'forest', 4: 'field' };

// ---------- Carte
const cards = [];
PLAYER_NAMES.forEach((name, p) => {
  for (const key of STARTER_KEYS) for (let i = 0; i < CARDS[key].supply; i += 1) cards.push({ key, back: 'market', label: 'Quattro Terre' });
});
for (const key of MARKET_KEYS) for (let i = 0; i < CARDS[key].supply; i += 1) cards.push({ key, back: 'market', label: 'Mercato' });
if (JUNK_KEY) for (let i = 0; i < CARDS[JUNK_KEY].supply; i += 1) cards.push({ key: JUNK_KEY, back: 'junk', label: 'Sabotatore' });
for (const o of OBJECTIVES) cards.push({ objective: o, back: 'objective', label: 'Obiettivo' });

const REWARD_FX = { jolly: 'RINFORZA', village: 'FONDAZIONE', city: 'FONDAZIONE', oro: 'ORO', freeBuy: 'PESCA', trash: 'ELIMINA' };
function objectiveFace(o) {
  const fx = REWARD_FX[Object.keys(o.reward)[0]] || 'ORO';
  return `<div class="tcard fO"><span class="tc-inner obj">
    <span class="obj-head"><span class="obj-dots" aria-label="Difficoltà ${o.difficulty}">${'●'.repeat(o.difficulty)}${'○'.repeat(5 - o.difficulty)}</span><span class="tc-name">${o.name}</span></span>
    <span class="obj-label">Condizione</span><span class="obj-text">${o.text}</span>
    <span class="obj-label">Premio</span><span class="obj-reward">${fxIcon(fx + '1')}${o.rewardText}</span>
    <span class="obj-foot">Reclamalo a fine turno · 1 per turno</span>
  </span></div>`;
}
function cardFront(c) {
  if (c.objective) return objectiveFace(c.objective);
  return `<div class="tcard f${frameOf(c.key)}">${cardFace(c.key)}</div>`;
}
const EMBLEM = '<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 96 50 50 96 4 50z" fill="#fbf7ee"/><path d="M50 10 50 50 10 50z" fill="#d6ccb1"/><path d="M50 10 90 50 50 50z" fill="#e2cfac"/><path d="M10 50 50 50 50 90z" fill="#a9c283"/><path d="M90 50 50 90 50 50z" fill="#eec457"/><path d="M50 4 96 50 50 96 4 50z" fill="none" stroke="#2b2118" stroke-width="3"/></svg>';
function cardBack(c) {
  return `<div class="back b-${c.back}"><div class="back-inner">${EMBLEM}<div class="back-title">Quattro Terre</div><div class="back-label">${c.label}</div></div></div>`;
}

function marks() { // segni di taglio attorno alla griglia 3×3
  const xs = [0, 63, 126, 189], ys = [0, 88, 176, 264];
  return [
    ...xs.flatMap((x) => [`<i class="cm v" style="left:${x}mm;top:-7mm"></i>`, `<i class="cm v" style="left:${x}mm;top:266mm"></i>`]),
    ...ys.flatMap((y) => [`<i class="cm h" style="top:${y}mm;left:-7mm"></i>`, `<i class="cm h" style="top:${y}mm;left:191mm"></i>`]),
  ].join('');
}
const cardPages = [];
for (let i = 0; i < cards.length; i += 9) {
  const slice = cards.slice(i, i + 9);
  const front = slice.map((c) => cardFront(c)).join('');
  const backSlots = Array.from({ length: 9 }, (_, s) => { const r = Math.floor(s / 3), col = 2 - (s % 3); return slice[r * 3 + col]; });
  const back = backSlots.map((c) => (c ? cardBack(c) : '<div class="back empty"></div>')).join('');
  const n = i / 9 + 1;
  cardPages.push(`<section class="page a4"><div class="page-tag">Carte · foglio ${n} di ${Math.ceil(cards.length / 9)}</div><div class="sheet">${front}${marks()}</div></section>`);
  if (WITH_BACKS) cardPages.push(`<section class="page a4"><div class="page-tag">Carte · foglio ${n} · retro (stampa fronte-retro, lato lungo)</div><div class="sheet">${back}${marks()}</div></section>`);
}

// ---------- Plancia (caselle da 50 mm)
function boardRows(rows, { colLabels = true } = {}) {
  const cells = rows.flatMap((r) => GRID[r].map((t, c) => {
    const name = TERRAINS[t].name;
    return `<div class="bcell cell ${CLASS[t]}">${t ? `<span class="b-num">${t}</span><span class="b-name">${name}</span>` : '<span class="b-lake">≈</span>'}<span class="b-coord">${'ABCDE'[c]}${r + 1}</span></div>`;
  })).join('');
  return `<div class="board-print" style="--rows:${rows.length}">${colLabels ? '<div class="b-cols"><span>A</span><span>B</span><span>C</span><span>D</span><span>E</span></div>' : ''}<div class="b-body"><div class="b-rows">${rows.map((r) => `<span>${r + 1}</span>`).join('')}</div><div class="b-grid">${cells}</div></div></div>`;
}
const legend = `<div class="b-legend"><span><i class="swatch mountain"></i>1 Montagna</span><span><i class="swatch hill"></i>2 Collina</span><span><i class="swatch forest"></i>3 Foresta</span><span><i class="swatch field"></i>4 Campo</span><span><i class="swatch lake"></i>Lago</span><span>Il numero è quante file di quattro passano per la casella.</span></div>`;
const boardA4 = `
<section class="page land"><div class="page-tag">Plancia · foglio 1 di 2 (righe 1–3) · taglia lungo il bordo basso della riga 3</div><div class="board-wrap-print">${boardRows([0, 1, 2])}</div></section>
<section class="page land"><div class="page-tag">Plancia · foglio 2 di 2 (righe 4–5) · accosta al foglio 1 e fissa con lo scotch sul retro</div><div class="board-wrap-print">${boardRows([3, 4], { colLabels: false })}${legend}</div></section>`;

// ---------- Segnalini
const tok = (cls, inner, n) => Array.from({ length: n }, () => `<span class="tok ${cls}">${inner}</span>`).join('');
const tokensPage = `<section class="page a4"><div class="page-tag">Segnalini · ritaglia lungo il cerchio (o usa pedine e monete di altri giochi)</div><div class="tokens">
${[0, 1].map((p) => `<div class="tok-group"><h3>${PLAYER_NAMES[p]}</h3>
<div class="tok-row">${tok(`col p${p}`, pieceSvg('col', p), RESERVE.col)}</div>
<div class="tok-row">${tok(`vil p${p}`, pieceSvg('vil', p), RESERVE.vil)}${tok(`city p${p}`, pieceSvg('city', p), RESERVE.city)}</div></div>`).join('')}
<div class="tok-group"><h3>Oro</h3><div class="tok-row">${tok('oro', '<b>1</b>', 30)}</div></div>
</div></section>`;

// ---------- Aiuto del giocatore
const fxRow = (code, text) => `<li>${fxIcon(code)}<b>${EFFECTS[code]?.name.replace(/ \d$/, ' X') || code}</b> ${text}</li>`;
const aid = (p) => `<div class="aid"><h3>Aiuto del giocatore · ${PLAYER_NAMES[p]}</h3>
<div class="aid-cols"><div>
<h4>Turno</h4><ol>
<li><b>Azioni.</b> Gioca le Speciali che vuoi e al massimo uno schieramento: scegli una casella e gioca carte con l’icona del suo terreno.</li>
<li><b>Acquisti.</b> Le carte rimaste in mano si spendono tutte per la parte sotto. Compra quanto vuoi con monete e oro. Se non compri nulla, prendi 1 oro.</li>
<li><b>Fine.</b> Reclama un obiettivo, scarta tutto, pesca 5 carte.</li></ol>
<h4>Ogni icona sulla casella scelta</h4><ul class="plain">
<li>${pieceSvg('col', p)} piazza 1 colono</li><li>${pieceSvg('vil', p)} 2 coloni → villaggio</li><li>${pieceSvg('city', p)} villaggio + 3 coloni → città</li></ul>
<h4>Controllo</h4><p>Coloni contro coloni: contesa. Il villaggio batte i coloni. Villaggio contro villaggio: contesa. La città chiude la casella per sempre.</p>
</div><div><h4>Effetti</h4><ul class="plain fxlist">
${fxRow('PESCA1', 'pesca X carte.')}${fxRow('ELIMINA1', 'togli dal gioco carte da mano o scarti.')}${fxRow('RIMUOVI1', 'togli X coloni avversari.')}${fxRow('ASSEDIO', 'un villaggio avversario torna colono.')}
${fxRow('MUOVI1', 'sposta coloni dove hai già un pezzo.')}${fxRow('RINFORZA1', 'aggiungi coloni dove hai già un pezzo.')}${fxRow('RICAMBIO', 'scarta e pesca, o scarta una carta del mercato.')}
${fxRow('ORO1', 'prendi X oro.')}${fxRow('SABOTA1', 'X Sabotatori negli scarti avversari.')}${fxRow('FONDAZIONE', 'il villaggio non costa icone.')}
</ul><h4>Fine partita</h4><p>Quattro in fila vince subito. Se finiscono i coloni di un giocatore o il mercato, vince chi controlla più caselle.</p></div></div></div>`;
const aidPage = `<section class="page a4"><div class="page-tag">Aiuto del giocatore · 2 copie</div><div class="aids">${aid(0)}${aid(1)}</div></section>`;

// ---------- Copertina e istruzioni
const cover = `<section class="page a4 cover"><div class="cover-in">
${EMBLEM}<h1>Quattro Terre</h1><p class="sub">Print &amp; play · ${VERSION} · 2 giocatori</p>
<h2>Cosa c’è in questo file</h2>
<table><tr><td>Plancia 5×5, caselle da 5 cm</td><td>2 fogli A4 orizzontali da unire (oppure il file A3)</td></tr>
<tr><td>2 mazzi iniziali</td><td>10 carte ciascuno, identici</td></tr>
<tr><td>Mercato</td><td>${MARKET_KEYS.reduce((n, k) => n + CARDS[k].supply, 0)} carte</td></tr>
<tr><td>Sabotatori</td><td>${JUNK_KEY ? CARDS[JUNK_KEY].supply : 0} carte vuote</td></tr>
<tr><td>Obiettivi</td><td>${OBJECTIVES.length} carte</td></tr>
<tr><td>Materiali da procurare</td><td>per giocatore ${RESERVE.col} coloni, ${RESERVE.vil} villaggi, ${RESERVE.city} città (pedine in due colori); circa 30 segnalini oro; ${cards.length} bustine 63×88 mm</td></tr>
<tr><td>Aiuto del giocatore</td><td>2 copie</td></tr></table>
<h2>Come stamparlo</h2><ul>
<li>Stampa al <b>100%</b> (dimensioni effettive), mai «adatta alla pagina»: le carte devono misurare 63×88 mm e le caselle 50×50 mm.</li>
<li>Carte: solo fronte, pensate per essere imbustate (bustine standard 63×88 mm). I mazzi iniziali sono uguali per i due giocatori: si mescolano con le carte comprate.</li>
<li>Taglia lungo i segni agli angoli dei fogli: le carte sono affiancate senza spazi, un taglio separa due carte.</li>
<li>Carta: normale da 80–120 g per le carte imbustate, cartoncino per la plancia.</li>
<li>Regole complete: «Regolamento di prova v0.6.docx», nella stessa cartella.</li></ul>
<h2>Preparazione rapida</h2><ol>
<li>Unisci la plancia. Ogni giocatore prende le pedine del suo colore e un mazzo iniziale (10 carte).</li>
<li>Mescola il mercato e scopri 5 carte. Metti da parte i Sabotatori. Mescola gli obiettivi e scoprine 3.</li>
<li>Chi inizia pesca 4 carte e prende 1 oro; l’altro pesca 5 carte e prende 2 oro.</li></ol>
</div></section>`;

const head = (title, size) => `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>${title}</title>
<link rel="stylesheet" href="./style.css"><link rel="stylesheet" href="./pnp.css"><style>@page { size: ${size}; margin: 0; }</style></head><body class="pnp">`;
const write = (name, html) => fs.writeFileSync(new URL(`./${name}`, import.meta.url), html);
// Tre documenti A4 (verticale, orizzontale, verticale) da unire in un solo PDF, più la plancia A3.
write('pnp-1-copertina.html', `${head('Quattro Terre — print & play', 'A4 portrait')}${cover}</body></html>`);
write('pnp-2-plancia.html', `${head('Quattro Terre — plancia A4', 'A4 landscape')}${boardA4}</body></html>`);
write('pnp-3-carte.html', `${head('Quattro Terre — carte', 'A4 portrait')}${cardPages.join('')}${WITH_TOKENS ? tokensPage : ''}${aidPage}</body></html>`);
write('pnp-plancia-a3.html', `${head('Quattro Terre — plancia A3', 'A3 portrait')}<section class="page a3"><div class="page-tag">Plancia intera · A3 · caselle da 5 cm</div><div class="board-wrap-print">${boardRows([0, 1, 2, 3, 4])}${legend}</div></section></body></html>`);
console.log(`PNP: ${cards.length} carte su ${Math.ceil(cards.length / 9)} fogli${WITH_BACKS ? ' (+ retro)' : ''}, plancia, ${WITH_TOKENS ? 'segnalini, ' : ''}aiuti.`);
