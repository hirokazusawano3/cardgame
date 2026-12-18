// Screenshot staging: each scene plays the real engine forward with a
// simple keeper's policy (vault the big ones early, release the rest,
// haul when storm risk passes 45%), so every frame is a real game state.
import { Game, stormChance } from './engine.js';
import { SCREEN_PLAY, SCREEN_HOWTO, SCREEN_LEDGER } from './render.js';

function policy(game) {
  const idx = game.handYou.findIndex((c) => c.value >= 8);
  const risk = stormChance(game.dive, game.you);
  if (game.you.vault.length >= 4 && risk > 0.45) game.haulYou();
  game.selected = idx >= 0 ? idx : 0;
  game.playYou(idx >= 0 && game.turn <= 8 ? 'vault' : 'release');
}
export function stageShot(name, _game) {
  if (name === 'howto') return { game: new Game(7, 0, 0), screen: SCREEN_HOWTO };
  if (name === 'ledger') { const g = new Game(11, 5, 2); for (let i = 0; i < 7; i++) policy(g); return { game: g, screen: SCREEN_LEDGER }; }
  if (name === 'storm') {
    const g = new Game(19, 8, 6); // Hadal dive vs The Kraken
    for (let i = 0; i < 7; i++) policy(g);
    g.lastStorm = 'The Kraken wakes and counts your net — vault at x' + ' risk, Dawn is coming.';
    return { game: g, screen: SCREEN_PLAY };
  }
  const g = new Game(7, 2, 1);
  for (let i = 0; i < 5; i++) policy(g);
  return { game: g, screen: SCREEN_PLAY };
}
