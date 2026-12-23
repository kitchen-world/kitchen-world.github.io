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
- Where we are: Three recipes playable and scored (eggs, spaghetti, pancakes). Station letter shortcuts (editable in Settings, ignored while typing), R recipes, Esc kitchen (leaves recipes open), Cmd/Ctrl+comma, N, Z.
- Food rules live in `sim.js` (scorePasta, scoreEggs); recipe text and source links in `data.js`. Loose ingredients with no food model just sit in the pan/pot.
- Next steps: Try pancakes; later chicken stir-fry + rice, oven + muffins.

## Publishing
- Live at https://kitchen-world.github.io (public repo kitchen-world/kitchen-world.github.io, GitHub Pages from main).
- After each round: commit, `git push`, check the site. Keep real names and personal details out of files and commits (git config is set to the username).
