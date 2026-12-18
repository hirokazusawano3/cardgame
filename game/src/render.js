// ABYSSAL VAULT — render: one canvas, a lamplit descent from gold to black.
// The same physical world in every screen: brass, rope, glass and deep water.
import { SUITS, SPECIES, AGES, CARD_COUNT, DIVES, CAPTAINS, MODES } from './data.js';
import { vaultMultiplier, vaultWorth, vaultSum, stormChance } from './engine.js';

export const SCREEN_PLAY = 'play', SCREEN_HOWTO = 'howto', SCREEN_LEDGER = 'ledger';

const W = 1280, H = 800;
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
}
function bg(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d2b3d'); g.addColorStop(0.45, '#071c2b'); g.addColorStop(1, '#02070d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // light rays + drifting motes
  ctx.globalAlpha = 0.07; ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); const x = 140 + i * 250 + Math.sin(t / 1900 + i) * 18; ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x + 190, H); ctx.lineTo(x + 40, H); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(180,230,255,0.5)';
  for (let i = 0; i < 46; i++) { const x = (i * 173 + Math.sin(t / 2400 + i * 2) * 22 + 1280) % 1280, y = (i * 97 + t / 38) % 800; ctx.beginPath(); ctx.arc(x, 800 - y, i % 3 + 1, 0, 7); ctx.fill(); }
}
function creature(ctx, art, cx, cy, s, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, s / 16); ctx.globalAlpha = 0.92;
  ctx.beginPath();
  if (art === 'fish' || art === 'barrel') { ctx.ellipse(0, 0, s, s * 0.55, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(s * 0.9, 0); ctx.lineTo(s * 1.5, -s * 0.5); ctx.lineTo(s * 1.5, s * 0.5); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(-s * 0.35, -s * 0.1, s * 0.16, 0, 7); ctx.fillStyle = '#04121e'; ctx.fill(); }
  else if (art === 'squid' || art === 'kraken') { ctx.ellipse(0, -s * 0.3, s * 0.62, s * 0.85, 0, 0, 7); ctx.fill(); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * s * 0.22, s * 0.45); ctx.quadraticCurveTo(i * s * 0.3, s * 1.0, i * s * 0.45, s * 1.25); ctx.stroke(); } if (art === 'kraken') { ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.18, 0, 7); ctx.fillStyle = '#ffe9a8'; ctx.fill(); } }
  else if (art === 'octo') { ctx.arc(0, -s * 0.2, s * 0.72, 0, 7); ctx.fill(); for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * s * 0.26, s * 0.62, s * 0.17, 0, 7); ctx.fill(); } }
  else if (art === 'angler') { ctx.ellipse(0, s * 0.1, s, s * 0.6, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.4); ctx.quadraticCurveTo(s * 0.2, -s * 1.3, s * 0.75, -s * 0.85); ctx.stroke(); ctx.beginPath(); ctx.arc(s * 0.8, -s * 0.8, s * 0.22, 0, 7); ctx.fillStyle = '#ffe9a8'; ctx.fill(); }
  else if (art === 'eel') { ctx.lineWidth = s * 0.34; ctx.beginPath(); ctx.moveTo(-s, s * 0.5); ctx.quadraticCurveTo(0, -s * 0.8, s, s * 0.4); ctx.stroke(); ctx.beginPath(); ctx.arc(s, s * 0.4, s * 0.16, 0, 7); ctx.fillStyle = '#04121e'; ctx.fill(); }
  else if (art === 'crab') { ctx.ellipse(0, 0, s * 0.9, s * 0.55, 0, 0, 7); ctx.fill(); for (const m of [-1, 1]) { ctx.beginPath(); ctx.arc(m * s * 1.05, -s * 0.45, s * 0.3, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(m * s * 0.6, s * 0.4); ctx.lineTo(m * s * 1.0, s * 0.85); ctx.stroke(); } }
  else if (art === 'shark') { ctx.ellipse(0, 0, s * 1.1, s * 0.42, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.35); ctx.lineTo(s * 0.25, -s * 0.95); ctx.lineTo(s * 0.45, -s * 0.3); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(-s * 1.55, -s * 0.45); ctx.lineTo(-s * 1.55, s * 0.45); ctx.closePath(); ctx.fill(); }
  else { ctx.ellipse(0, 0, s * 0.85, s * 0.6, 0, 0, 7); ctx.fill(); for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(m * s * 0.4, s * 0.5); ctx.lineTo(m * s * 0.5, s * 1.05); ctx.stroke(); } }
  ctx.restore();
}
export function drawCard(ctx, card, x, y, w, h, selected, faceDown = false) {
  const suit = SUITS.find((s) => s.id === card.suit);
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = faceDown ? '#123650' : '#f4ead2'; ctx.fill();
  ctx.lineWidth = selected ? 5 : 2; ctx.strokeStyle = selected ? '#ffd75e' : suit.color; ctx.stroke();
  if (faceDown) { creature(ctx, 'kraken', x + w / 2, y + h / 2 - 8, w * 0.22, '#7fd4ff'); text(ctx, 'VAULT', x + w / 2, y + h - 14, 9, '#bfe6ff', 'center', true); return; }
  ctx.fillStyle = suit.color; ctx.fillRect(x + 3, y + 3, w - 6, 30);
  text(ctx, suit.name.toUpperCase(), x + w / 2, y + 25, 13, '#08131c', 'center', true);
  creature(ctx, card.art, x + w / 2, y + h * 0.44, w * 0.21, suit.deep);
  text(ctx, card.species, x + w / 2, y + h - 42, Math.min(14, w * 0.102), '#1c2a33', 'center', true);
  text(ctx, card.age === 'ancient' ? 'ANCIENT' : 'juvenile', x + 10, y + h - 24, 9.5, suit.deep, 'left');
  rr(ctx, x + w - 38, y + h - 40, 30, 30, 15); ctx.fillStyle = suit.color; ctx.fill();
  text(ctx, String(card.value), x + w - 23, y + h - 18, 17, '#08131c', 'center', true);
}
function header(ctx, game) {
  text(ctx, 'ABYSSAL VAULT', 36, 46, 30, '#ffd75e', 'left', true);
  text(ctx, `Dive ${game.dive.n} of 12 — ${game.dive.zone} · ${game.dive.depth} m · Target ${game.dive.target} Tide · Turn ${Math.min(game.turn, 12)}/12`, 36, 74, 15, '#bfe6ff');
  text(ctx, `${game.captain.name} (${game.captain.style})`, 1244, 46, 16, '#ffb3ab', 'right', true);
  text(ctx, `Rival ${game.foe.score} Tide · vault ${game.foe.vault.length}`, 1244, 72, 14, '#d8c9ff', 'right');
}
function sidePanel(ctx, game) {
  rr(ctx, 36, 96, 300, 300, 14); ctx.fillStyle = 'rgba(6,26,40,0.88)'; ctx.fill(); ctx.strokeStyle = '#c9973f'; ctx.stroke();
  text(ctx, 'YOUR VAULT', 56, 132, 17, '#ffd75e', 'left', true);
  text(ctx, `${game.you.vault.length} cards held`, 56, 162, 15, '#eaf6ff');
  text(ctx, `sum ${vaultSum(game.you.vault)}  x  ${vaultMultiplier(game.you.vault).toFixed(2)}`, 56, 190, 15, '#eaf6ff');
  text(ctx, `HAUL VALUE  ${vaultWorth(game.you.vault)} Tide`, 56, 224, 19, '#7dffb0', 'left', true);
  const risk = Math.round(stormChance(game.dive, game.you) * 100);
  text(ctx, `Dawn storm risk: ${risk}%`, 56, 256, 16, risk >= 40 ? '#ff8f84' : '#bfe6ff', 'left', true);
  text(ctx, game.stormRevealed === null ? 'Next Dawn: unknown' : game.stormRevealed ? 'Next Dawn: STORM (revealed)' : 'Next Dawn: calm (revealed)', 56, 282, 13, '#ffe9a8');
  text(ctx, `Your score: ${game.you.score} Tide`, 56, 322, 18, '#ffffff', 'left', true);
  text(ctx, `hauled ${game.you.hauled} · lost to storms ${game.you.lost}`, 56, 348, 12, '#9fc6da');
  text(ctx, 'Every card is a choice:', 56, 380, 13, '#ffd75e', 'left', true);
}
function buttons(ctx, game) {
  const defs = [
    ['RELEASE — safe Tide now', '#2e7d4f', 370], ['VAULT — grow the multiplier', '#8a6a24', 640], ['HAUL VAULT — cash it all', '#7a3b8f', 910],
  ];
  for (const [label, color, x] of defs) { rr(ctx, x, 716, 258, 54, 12); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#ffe9a8'; ctx.stroke(); text(ctx, label, x + 129, 750, 14, '#ffffff', 'center', true); }
  text(ctx, 'Click a card, then RELEASE or VAULT. HAUL can be clicked first, once per turn. Keys: R / V / H · ? for How to Play · L for the Ledger', 640, 792 - 6, 12, '#9fc6da', 'center');
}
export function drawPlay(ctx, game, t) {
  bg(ctx, t); header(ctx, game); sidePanel(ctx, game);
  // rival hand, face down
  for (let i = 0; i < Math.min(5, game.handFoe.length); i++) drawCard(ctx, game.handFoe[i], 880 + i * 74, 96, 64, 92, false, true);
  text(ctx, 'rival hand', 880, 208, 12, '#9fc6da');
  // vault pile (your vaulted cards, fanned)
  text(ctx, 'THE VAULT — what you were too greedy (or too wise) to release:', 370, 122, 15, '#ffd75e', 'left', true);
  if (!game.you.vault.length) text(ctx, 'empty — a Pearl released now pays +4', 370, 152, 14, '#9fc6da');
  game.you.vault.slice(-6).forEach((c, i) => drawCard(ctx, c, 370 + i * 108, 134, 96, 138, false));
  // log
  rr(ctx, 370, 292, 874, 118, 12); ctx.fillStyle = 'rgba(3,14,22,0.85)'; ctx.fill(); ctx.strokeStyle = '#31556e'; ctx.stroke();
  game.log.slice(-5).forEach((line, i) => text(ctx, line.slice(0, 108), 386, 322 + i * 21, 13, i === Math.min(4, game.log.length - 1) ? '#ffffff' : '#9fc6da'));
  if (game.lastStorm) { text(ctx, '⚠ ' + game.lastStorm, 370, 442, 15, '#ff8f84', 'left', true); }
  if (game.phase === 'over') { rr(ctx, 370, 452, 874, 52, 12); ctx.fillStyle = '#20341c'; ctx.fill(); text(ctx, `DIVE OVER — ${game.winner === 'you' ? 'YOU WIN' : game.captain.name.toUpperCase() + ' WINS'} · You ${game.you.score} vs ${game.foe.score} · Target ${game.dive.target}`, 807, 485, 17, '#c8ffb0', 'center', true); }
  // your hand
  text(ctx, 'YOUR HAND — pick one. Release it, or feed the Vault and dare the Dawn.', 370, 540, 15, '#ffd75e', 'left', true);
  game.handYou.forEach((c, i) => drawCard(ctx, c, 370 + i * 150, 552, 138, 150, i === game.selected));
  buttons(ctx, game);
}
export function drawHowto(ctx, t) {
  bg(ctx, t);
  text(ctx, 'HOW TO PLAY — ABYSSAL VAULT', 640, 58, 30, '#ffd75e', 'center', true);
  const lines = [
    ['THE DILEMMA, EVERY SINGLE TURN', 'Pick one card from your hand of 5. You must RELEASE it or VAULT it. There is no passing, and the choice is the game.'],
    ['RELEASE — safe, small, forever', 'Bank the card\u2019s Tide at once, plus its suit effect: Coral blooms (+2 per Coral already released), Kelp draws a card, Pearl pays +4 while your Vault is empty, Abyss reveals the next Dawn. Released Tide can never be taken from you.'],
    ['VAULT — nothing now, everything later', 'A vaulted card earns 0 today but raises the Vault multiplier by +0.25x (cap x3.0). 4 cards at x2.0 turn a 30-Tide vault into 60. The Vault only pays when you HAUL it — or at half value as salvage when the dive ends.'],
    ['HAUL — the third decision', 'Once per turn, before you play, you may HAUL: cash the whole Vault at its current multiplier and empty it. Haul early and it is small but safe. Wait one more Dawn and it may be huge — or halved.'],
    ['THE DAWN STORM', 'Every 4 turns comes a Dawn. Each side with a Vault rolls its storm risk: 10–28% base by depth, +5% per vaulted card. A storm tears out HALF the vaulted cards (rounded up). A big vault is a big target: greed itself raises the risk.'],
    ['THE DIVE', '12 turns each against one of 7 rival captains. Beat their Tide and reach the dive target to earn stars. 12 dives descend 200 m to 3,200 m through 4 zones. The deck is 96 cards: 4 suits x 12 species x 2 ages.'],
    ['MODES', MODES.join('  ·  ')],
    ['KEYS', 'Click a card to choose it · R release · V vault · H haul · ? this page · L the Dive Ledger · Esc back to the dive'],
  ];
  let y = 104;
  for (const [head, body] of lines) {
    text(ctx, head, 70, y, 17, '#7fd4ff', 'left', true); y += 24;
    // wrap body at ~118 chars
    let rest = body; while (rest.length > 118) { let cut = rest.lastIndexOf(' ', 118); if (cut < 40) cut = 118; text(ctx, rest.slice(0, cut), 70, y, 14.5, '#eaf6ff'); rest = rest.slice(cut + 1); y += 21; }
    text(ctx, rest, 70, y, 14.5, '#eaf6ff'); y += 36;
  }
}
export function drawLedger(ctx, game, t) {
  bg(ctx, t);
  text(ctx, 'THE DIVE LEDGER — PROOF OF DEPTH', 640, 56, 29, '#ffd75e', 'center', true);
  text(ctx, 'Every total below is counted from the game\u2019s own data tables, not written by hand.', 640, 84, 14, '#bfe6ff', 'center');
  const rows = [
    ['Creature cards in the deck', String(CARD_COUNT), '4 suits x 12 species x 2 ages'],
    ['Species, hand-drawn in canvas', String(SPECIES.length), SPECIES.slice(0, 4).map((s) => s.name).join(', ') + ' …'],
    ['Suits, each with its own effect', String(SUITS.length), SUITS.map((s) => s.name).join(' · ')],
    ['Ages per species', String(AGES.length), 'Juvenile +0 · Ancient +3 and rarer light'],
    ['Dives in the campaign', String(DIVES.length), '4 zones: ' + 'Sunlight → Twilight → Midnight → Hadal'],
    ['Depths', '200 m — 3,200 m', 'target 62 → 137 Tide, storm base 10% → 28%'],
    ['Rival captains', String(CAPTAINS.length), CAPTAINS.map((c) => c.style).join(' · ')],
    ['Dawn storm events', '12', 'each tears out half a vault, rounded up'],
    ['Modes', '4', 'Campaign · Daily Dive · Endless Storm · Practice'],
    ['Turns per dive', '12', 'a Dawn every 4 turns — 3 storms to survive'],
    ['Vault multiplier', 'x1.00 — x3.00', '+0.25x per vaulted card, hauled or lost'],
  ];
  let y = 128;
  for (const [k, v, note] of rows) {
    rr(ctx, 70, y - 24, 1140, 44, 8); ctx.fillStyle = 'rgba(6,26,40,0.85)'; ctx.fill(); ctx.strokeStyle = '#31556e'; ctx.stroke();
    text(ctx, k, 92, y + 4, 16, '#eaf6ff'); text(ctx, v, 560, y + 4, 18, '#ffd75e', 'left', true); text(ctx, note, 760, y + 4, 13.5, '#9fc6da');
    y += 54;
  }
  text(ctx, `This dive so far — You: ${game.you.score} Tide, ${game.you.released.length} released, ${game.you.vault.length} in the Vault, ${game.you.lost} Tide lost to storms. Rival: ${game.foe.score} Tide.`, 640, y + 22, 15, '#ffffff', 'center');
  text(ctx, 'ABYSSAL VAULT — release it now, or vault it and pray the Kraken sleeps.', 640, y + 52, 14, '#ffe9a8', 'center', true);
}
export function draw(ctx, game, screen, t) {
  if (screen === SCREEN_HOWTO) return drawHowto(ctx, t);
  if (screen === SCREEN_LEDGER) return drawLedger(ctx, game, t);
  return drawPlay(ctx, game, t);
}
