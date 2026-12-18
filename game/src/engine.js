// ABYSSAL VAULT — engine: the dilemma is the whole game.
// Every turn you pick one card and must choose:
//   RELEASE it — bank its Tide now, plus its suit effect, safe forever.
//   VAULT it   — it earns nothing yet, but every vaulted card raises the
//                vault multiplier (+0.25x, cap x3.0). At each Dawn (every
//                4 turns) a storm may tear the vault and take half of it.
//   HAUL       — once per turn, before you play, cash the whole vault at
//                its current multiplier. Hauling early is safe and small;
//                hauling late is rich — if the Kraken lets you.
import { buildDeck, SUITS, CAPTAINS, DIVES, STORMS, TURNS_PER_DIVE, HAND_SIZE } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function vaultMultiplier(vault) { return Math.min(3, 1 + 0.25 * vault.length); }
export function vaultSum(vault) { return vault.reduce((a, c) => a + c.value, 0); }
export function vaultWorth(vault) { return Math.floor(vaultSum(vault) * vaultMultiplier(vault)); }
export function stormChance(dive, side) {
  return Math.min(0.85, (dive.stormBase + side.vault.length * 5) / 100);
}

function newSide(name, style) {
  return { name, style, score: 0, vault: [], released: [], hauled: 0, lost: 0, coralCount: 0 };
}

export class Game {
  constructor(seed = 7, diveIndex = 0, captainIndex = 0) {
    this.rng = makeRng(seed);
    this.dive = DIVES[diveIndex];
    this.captain = CAPTAINS[captainIndex % CAPTAINS.length];
    const deck = buildDeck();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    this.deck = deck;
    this.you = newSide('You', 'Keeper of the Vault');
    this.foe = newSide(this.captain.name, this.captain.style);
    this.handYou = this.draw(HAND_SIZE); this.handFoe = this.draw(HAND_SIZE);
    this.turn = 1; this.phase = 'play'; this.selected = 0;
    this.stormRevealed = null; this.lastStorm = ''; this.lastEvent = 'Choose a card: RELEASE it for safe Tide, or VAULT it and dare the Dawn.';
    this.log = ['Dive ' + this.dive.n + ' — ' + this.dive.zone + ', ' + this.dive.depth + ' m. Target ' + this.dive.target + ' Tide.'];
    this.hauledThisTurn = false; this.winner = '';
  }
  draw(n) { const out = []; for (let i = 0; i < n && this.deck.length; i++) out.push(this.deck.pop()); return out; }
  suitOf(card) { return SUITS.find((s) => s.id === card.suit); }

  release(side, hand, idx) {
    const [card] = hand.splice(idx, 1);
    let gain = card.value; const fx = [];
    if (card.suit === 'coral') { const b = side.coralCount * 2; gain += b; side.coralCount++; if (b) fx.push('reef bloom +' + b); }
    if (card.suit === 'pearl' && side.vault.length === 0) { gain += 4; fx.push('clean net +4'); }
    if (card.suit === 'kelp') { const d = this.draw(1); if (d.length) { hand.push(d[0]); fx.push('drew a card'); } }
    if (card.suit === 'abyss' && side === this.you) { this.stormRevealed = this.peekStorm(); fx.push('next Dawn revealed: ' + (this.stormRevealed ? 'STORM' : 'calm')); }
    side.score += gain; side.released.push(card);
    return { card, gain, fx };
  }
  peekStorm() { return this.rng() < stormChance(this.dive, this.you); }
  vault(side, hand, idx) { const [card] = hand.splice(idx, 1); side.vault.push(card); return card; }
  haul(side) {
    const worth = vaultWorth(side.vault); const n = side.vault.length;
    side.score += worth; side.hauled += worth; side.vault = [];
    return { worth, n };
  }
  dawn() {
    const events = [];
    for (const side of [this.you, this.foe]) {
      if (!side.vault.length) continue;
      const roll = side === this.you && this.stormRevealed !== null ? this.stormRevealed : this.rng() < stormChance(this.dive, side);
      if (roll) {
        const lost = Math.ceil(side.vault.length / 2);
        const lostCards = side.vault.splice(0, lost); side.lost += lostCards.reduce((a, c) => a + c.value, 0);
        const ev = STORMS[Math.floor(this.rng() * STORMS.length)];
        this.lastStorm = ev; events.push(side.name + ': STORM — ' + ev + '. Lost ' + lost + ' vaulted cards.');
      } else events.push(side.name + ': the Dawn stays calm. The vault holds (' + side.vault.length + ' cards, x' + vaultMultiplier(side.vault).toFixed(2) + ').');
    }
    this.stormRevealed = null; return events;
  }
  playYou(action) {
    if (this.phase !== 'play') return;
    const idx = Math.min(this.selected, this.handYou.length - 1);
    if (action === 'release') { const r = this.release(this.you, this.handYou, idx); this.say('You RELEASE ' + r.card.label + ' (' + this.suitOf(r.card).name + ' ' + r.card.value + ') for +' + r.gain + ' Tide' + (r.fx.length ? ' — ' + r.fx.join(', ') : '') + '.'); }
    else { const c = this.vault(this.you, this.handYou, idx); this.say('You VAULT ' + c.label + ' (' + this.suitOf(c).name + ' ' + c.value + '). Vault now ' + this.you.vault.length + ' cards, worth ' + vaultWorth(this.you.vault) + ' if hauled — storm risk ' + Math.round(stormChance(this.dive, this.you) * 100) + '% at Dawn.'); }
    // Draw back up to a full hand — a Kelp release already drew its card
    // inside release(), so only top up when the hand is actually short.
    if (this.handYou.length < HAND_SIZE) this.handYou.push(...this.draw(1)); this.selected = 0; this.hauledThisTurn = false;
    this.playFoe();
    if (this.turn % 4 === 0) for (const e of this.dawn()) this.say(e);
    if (this.turn >= TURNS_PER_DIVE) this.finish(); else this.turn++;
  }
  haulYou() {
    if (this.phase !== 'play' || this.hauledThisTurn || !this.you.vault.length) return;
    const r = this.haul(this.you); this.hauledThisTurn = true;
    this.say('You HAUL the vault: ' + r.n + ' cards cashed for +' + r.worth + ' Tide. Safe — and smaller than it could have been.');
  }
  playFoe() {
    if (!this.handFoe.length) return;
    const c = this.captain; const hand = this.handFoe;
    let best = 0; for (let i = 1; i < hand.length; i++) if (hand[i].value > hand[best].value) best = i;
    const risk = stormChance(this.dive, this.foe);
    if (this.foe.vault.length >= 3 && risk >= c.haulAt) { const r = this.haul(this.foe); this.say(c.name + ' HAULS ' + r.n + ' cards for +' + r.worth + ' (' + c.style + ' knows when).'); }
    if (this.rng() < c.vaultBias && hand[best].value >= 5) { const card = this.vault(this.foe, hand, best); this.say(c.name + ' vaults a ' + this.suitOf(card).name + ' ' + card.value + ' and smiles.'); }
    else { const r = this.release(this.foe, hand, best); this.say(c.name + ' releases ' + r.card.label + ' for +' + r.gain + '.'); }
    if (this.handFoe.length < HAND_SIZE) this.handFoe.push(...this.draw(1));
  }
  finish() {
    this.phase = 'over';
    for (const side of [this.you, this.foe]) { const salvage = Math.floor(vaultWorth(side.vault) / 2); side.score += salvage; if (salvage) this.say(side.name + ': unhauled vault salvaged at half — +' + salvage + '. Greed taxed.'); side.vault = []; }
    this.winner = this.you.score >= this.foe.score ? 'you' : 'foe';
    this.say('Dive over: You ' + this.you.score + ' — ' + this.foe.score + ' ' + this.captain.name + '. Target was ' + this.dive.target + '.');
  }
  say(t) { this.lastEvent = t; this.log.push(t); if (this.log.length > 9) this.log.shift(); }
}
