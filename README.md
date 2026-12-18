[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![rank](https://make.fun/badge/best-card-game-20261218-0000/hirokazusawano3/cardgame/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![reward](https://make.fun/badge/best-card-game-20261218-0000/hirokazusawano3/cardgame/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# ABYSSAL VAULT — release it now, or vault it and pray the Kraken sleeps

**Every turn you must release a creature-card for safe Tide or vault it — vaulted cards grow a multiplier up to ×3.0 across 96 cards, 12 dives and 7 rival captains, but each Dawn a storm can tear the vault in half, and greed itself (+5% risk per vaulted card) summons it.**

You are the keeper of a salvage vault on the sea floor, duelling a rival captain over one dive of 12 turns. Your hand holds 5 creature cards from a 96-card deck — 4 suits (Coral, Kelp, Pearl, Abyss) × 12 species × 2 ages — and every card you pick forces the same dilemma:

- **RELEASE** it: bank its Tide at once, plus its suit effect (Coral blooms, Kelp draws, Pearl pays +4 on an empty vault, Abyss reveals the next Dawn). Safe forever.
- **VAULT** it: it earns nothing yet, but every vaulted card raises the vault multiplier by +0.25× (cap ×3.0).
- **HAUL** (once per turn, before you play): cash the whole vault at its current multiplier. Early is small and safe; late is rich — if you get there.

Every 4 turns comes a **Dawn**. Each vault rolls its storm risk — 10–28% by depth, **+5% per vaulted card** — and a storm tears out half the vaulted cards. Unhauled vaults at dive's end salvage at only half value: the deep taxes greed either way.

## The deep, counted from the data

- **96 creature cards** — 4 suits × 12 species × 2 ages (Juvenile / Ancient), every species drawn in canvas
- **12 dives** in 4 zones — Sunlight Shelf, Twilight Trench, Midnight Rift, Hadal Throne — from 200 m to 3,200 m, targets 62 → 137 Tide
- **7 rival captains** with named temperaments, from the Sprinter who never vaults to The Kraken, who vaults almost everything
- **12 dawn storm events**, a vault multiplier of ×1.00–×3.00, and **4 modes**: Campaign, Daily Dive, Endless Storm, Practice Shelf
- A **Dive Ledger** screen that quotes every total from the game's own data tables

## Play it

Open `game/index.html` in a desktop browser — it plays offline from its own files, no build step, no network. Or serve it:

```
node serve.ts        # then http://localhost:8080
```

Click a card, then RELEASE or VAULT; HAUL can be clicked first. Keys: `1–5` choose a card, `R` release, `V` vault, `H` haul, `?` How to Play, `L` the Dive Ledger.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library
- `game/` — the game itself: `index.html`, `style.css`, and `src/` modules — `data.js` holds the deep as data (suits, species, dives, captains, storms), `engine.js` runs the release / vault / haul dilemma and the dawn storms, `render.js` paints every screen and creature, `main.js` handles input, `shots.js` stages the screenshots, `audio.js` is a WebAudio pocket synth (no audio files)
- `screenshots/` — four real renders of the game's own code: a dive under way, the full How to Play, a Kraken dawn closing on a full vault, and the Dive Ledger
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
