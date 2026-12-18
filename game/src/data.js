// ABYSSAL VAULT — the deep as data.
// 96 creature cards: 4 suits x 12 species x 2 ages (Juvenile, Ancient).
// Every number the screenshots quote is counted from these tables.

export const SUITS = [
  { id: 'coral', name: 'Coral', color: '#ff6b5e', deep: '#8f2d26', glyph: 'branch',
    effect: 'Release: +2 Tide for every Coral you have already released this dive (the reef blooms).' },
  { id: 'kelp', name: 'Kelp', color: '#4ecb71', deep: '#1d5c33', glyph: 'frond',
    effect: 'Release: draw a card at once (the forest feeds you another chance).' },
  { id: 'pearl', name: 'Pearl', color: '#f2d38a', deep: '#8a6a24', glyph: 'orb',
    effect: 'Release: +4 Tide if your Vault is empty (a clean net shines brightest).' },
  { id: 'abyss', name: 'Abyss', color: '#8f7bff', deep: '#3d2f7a', glyph: 'eye',
    effect: 'Release: the next Dawn storm is revealed before you decide (the deep shows its hand).' },
];

// 12 species per suit would repeat art; instead 12 species overall, each
// printed in all 4 suits — 48 base cards — and each in 2 ages = 96 cards.
export const SPECIES = [
  { name: 'Lanternfish', base: 3, art: 'fish', note: 'carries its own dawn' },
  { name: 'Glass Squid', base: 4, art: 'squid', note: 'invisible until it blinks' },
  { name: 'Dumbo Octopus', base: 5, art: 'octo', note: 'flies through black water' },
  { name: 'Angler Empress', base: 9, art: 'angler', note: 'her lure is a small moon' },
  { name: 'Barreleye', base: 6, art: 'barrel', note: 'sees through its own skull' },
  { name: 'Vampire Squid', base: 7, art: 'squid', note: 'turns itself inside out' },
  { name: 'Gulper Eel', base: 8, art: 'eel', note: 'a mouth with a tail attached' },
  { name: 'Yeti Crab', base: 4, art: 'crab', note: 'farms bacteria on its arms' },
  { name: 'Frilled Shark', base: 10, art: 'shark', note: 'a fossil that never retired' },
  { name: 'Sea Pig', base: 3, art: 'pig', note: 'walks the abyssal plain' },
  { name: 'Tripod Fish', base: 5, art: 'fish', note: 'stands still for a decade' },
  { name: 'Kraken Calf', base: 12, art: 'kraken', note: 'mother is listening' },
];

export const AGES = [
  { id: 'juvenile', name: 'Juvenile', bonus: 0 },
  { id: 'ancient', name: 'Ancient', bonus: 3 },
];

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const sp of SPECIES) {
      for (const age of AGES) {
        deck.push({
          suit: suit.id, species: sp.name, art: sp.art, age: age.id,
          value: sp.base + age.bonus, note: sp.note,
          label: `${age.name} ${sp.name}`,
        });
      }
    }
  }
  return deck; // 4 x 12 x 2 = 96 cards
}

export const CARD_COUNT = buildDeck().length;

// 12 dives: 4 zones x 3 depths, each with a target and a storm temper.
export const ZONES = ['Sunlight Shelf', 'Twilight Trench', 'Midnight Rift', 'Hadal Throne'];
export const DIVES = [];
for (let z = 0; z < 4; z++) {
  for (let d = 0; d < 3; d++) {
    DIVES.push({
      n: z * 3 + d + 1, zone: ZONES[z], depth: 200 + z * 900 + d * 300,
      target: 62 + z * 16 + d * 7, stormBase: 10 + z * 4 + d * 2,
    });
  }
}

// 7 rival captains, each with a vault temperament the ledger names.
export const CAPTAINS = [
  { name: 'Captain Mireille', style: 'Hoarder', vaultBias: 0.75, haulAt: 0.55 },
  { name: 'Captain Okonkwo', style: 'Sprinter', vaultBias: 0.25, haulAt: 0.25 },
  { name: 'Captain Svala', style: 'Storm-reader', vaultBias: 0.55, haulAt: 0.40 },
  { name: 'Captain Ilya', style: 'Gambler', vaultBias: 0.85, haulAt: 0.70 },
  { name: 'Captain Tomás', style: 'Banker', vaultBias: 0.45, haulAt: 0.35 },
  { name: 'Captain Wen', style: 'Opportunist', vaultBias: 0.60, haulAt: 0.45 },
  { name: 'The Kraken', style: 'Mother', vaultBias: 0.95, haulAt: 0.90 },
];

// 12 dawn storm events: when a storm hits, one of these tears the vault.
export const STORMS = [
  'The Kraken wakes and counts your net', 'A thermal vent erupts below the vault',
  'The current reverses without warning', 'A frilled shark patrols the haul line',
  ' bioluminescent bloom blinds the crew', 'The bell of a drowned ship tolls',
  'Pressure cracks sing along the hull', 'A glass squid swarm steals the light',
  'The trench exhales a century of silt', 'Mother Kraken knocks, politely, twice',
  'A cold seep floods the lower deck', 'The abyss returns what it borrowed — violently',
].map((s) => s.trim());

export const MODES = ['Campaign — 12 dives', 'Daily Dive — one seed for everyone', 'Endless Storm — storms every dawn', 'Practice Shelf — calm water, no storms'];

export const TURNS_PER_DIVE = 12;
export const HAND_SIZE = 5;
