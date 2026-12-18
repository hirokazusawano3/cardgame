// ABYSSAL VAULT — main: canvas loop, clicks and keys, and the ?shot= staging.
import { Game } from './engine.js';
import { draw, SCREEN_PLAY, SCREEN_HOWTO, SCREEN_LEDGER } from './render.js';
import { stageShot } from './shots.js';
import { blip } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 800;
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let game = new Game(seed, 0, seed % 7);
let screen = SCREEN_PLAY;
if (params.get('shot')) { const staged = stageShot(params.get('shot'), game); game = staged.game; screen = staged.screen; }

function frame(t) { draw(ctx, game, screen, t || 0); status.textContent = game.lastEvent; requestAnimationFrame(frame); }
requestAnimationFrame(frame);

function cardAt(mx, my) {
  for (let i = 0; i < game.handYou.length; i++) {
    const x = 370 + i * 150, y = 552;
    if (mx >= x && mx <= x + 138 && my >= y && my <= y + 150) return i;
  }
  return -1;
}
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * (1280 / r.width), my = (e.clientY - r.top) * (800 / r.height);
  if (screen !== SCREEN_PLAY) { screen = SCREEN_PLAY; return; }
  const idx = cardAt(mx, my); if (idx >= 0) { game.selected = idx; return; }
  if (my >= 716 && my <= 770) {
    if (mx >= 370 && mx < 628) { game.playYou('release'); blip('release'); }
    else if (mx >= 640 && mx < 898) { game.playYou('vault'); blip('vault'); }
    else if (mx >= 910 && mx < 1168) { game.haulYou(); blip('haul'); }
  }
});
addEventListener('keydown', (e) => {
  if (e.key === '?') screen = SCREEN_HOWTO;
  else if (e.key === 'l' || e.key === 'L') screen = SCREEN_LEDGER;
  else if (e.key === 'Escape') screen = SCREEN_PLAY;
  else if (screen === SCREEN_PLAY && (e.key === 'r' || e.key === 'R')) { game.playYou('release'); blip('release'); }
  else if (screen === SCREEN_PLAY && (e.key === 'v' || e.key === 'V')) { game.playYou('vault'); blip('vault'); }
  else if (screen === SCREEN_PLAY && (e.key === 'h' || e.key === 'H')) { game.haulYou(); blip('haul'); }
  else if (screen === SCREEN_PLAY && /^[1-5]$/.test(e.key)) game.selected = Math.min(game.handYou.length - 1, Number(e.key) - 1);
});
