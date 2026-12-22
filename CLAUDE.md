# Cooking Game

Singleplayer retro-themed browser cooking simulator (like the Ground app). Goal: learn how to cook for real.

## Key files
- `index.html` (kitchen SVG set), `style.css` (Ground palette)
- `sim.js`: heat/time food model and scoring; `game.js`: stations and actions; `data.js`: spices, recipes

## How to run
- Double-click `index.html`. For testing: `python3 -m http.server 8765` in this folder.

## Decisions
- Layout: front-on pixel kitchen; clicking a station opens a close-up panel. Recipe tab closed by default, no "why". Fun and realistic with grace; seasoning is free unless extreme.
- Full ideas: pick ingredients/spices; actions (dice, mix, chop, measure, crack eggs, fill muffin tray); stove and oven with adjustable heat and a skippable timer.

## Status
- Last updated: 2026-12-22
- Where we are: Step 1 done: stove, fridge, bowl, spices, recipe tab and score work for scrambled eggs.
- Next steps: The player tries it; then board/pantry/sink + tomato garlic pasta, stir-fry + rice, oven + muffins. The player may share a pixel kitchen picture for art style.
