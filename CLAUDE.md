# Kitchen World

Singleplayer retro-themed browser cooking simulator (like the Ground app). Goal: learn how to cook for real.

## Key files
- `index.html`, `style.css` (Ground palette), `art.js` (all pixel art, drawn in code with black outlines; style ref: chunky pixel burger)
- `sim.js`: heat/time food model and scoring; `game.js`: stations and actions; `data.js`: spices, recipes

## How to run
- Double-click `index.html`. For testing: `python3 -m http.server 8765` in this folder.

## Decisions
- Layout: front-on pixel kitchen; clicking a station opens a close-up panel. Recipe tab closed by default, no "why". Fun and realistic with grace. Scoring is strict: only recipes started from the Recipes tab are scored, and 10/10 needs every listed ingredient and step, nothing extra.
- Full ideas: pick ingredients/spices; actions (dice, mix, chop, measure, crack eggs, fill muffin tray); stove and oven with adjustable heat and a skippable timer.

## Status
- Last updated: 2026-12-22
- Where we are: Live. Eggs open from the start; an 8/10 on eggs unlocks spaghetti and pancakes (`unlocked` in game.js). Clickable clock, station shortcuts, three scored recipes.
- Food rules live in `sim.js` (scorePasta, scoreEggs); recipe text and source links in `data.js`. Loose ingredients with no food model just sit in the pan/pot.
- Next steps: Try pancakes; later chicken stir-fry + rice, oven + muffins.

## Publishing
- Live at https://kitchen-world.github.io (public repo kitchen-world/kitchen-world.github.io, GitHub Pages from main).
- After each round: commit, `git push`, check the site. Keep real names and personal details out of files and commits (git config is set to the username).

## Tutorial
`tutorial.js`: welcome screen + Enter-driven tour, shown until localStorage `cooking-tutorial` is set (factory reset clears it).

## Audio (local only until the user confirms, then commit + push)
`sounds.js` plays the files in `sfx/` (score jingle is code); action-to-sound mapping is `soundFor`/`soundscape` in `game.js`; players have two 0-10 sliders in Settings: effects (6 = as balanced) and music (`sfx/music.mp3`, looped by an Audio element). `volumes.js` holds the user's locked per-sound levels: never reset or rescale them. The Sound Lab was removed at the user's request. No sound yet: pancake flip, unlock. Sounds need a web server: `python3 -m http.server 8766 --bind 127.0.0.1`.
