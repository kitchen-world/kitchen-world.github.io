# Cooking Game

Singleplayer retro-themed browser cooking simulator (like the Ground app). Goal: learn how to cook for real.

## Key files
- `index.html`, `style.css` (Ground palette), `art.js` (all pixel art, drawn in code with black outlines; style ref: chunky pixel burger)
- `sim.js`: heat/time food model and scoring; `game.js`: stations and actions; `data.js`: spices, recipes

## How to run
- Double-click `index.html`. For testing: `python3 -m http.server 8765` in this folder.

## Decisions
- Layout: front-on pixel kitchen; clicking a station opens a close-up panel. Recipe tab closed by default, no "why". Fun and realistic with grace; seasoning is free unless extreme.
- Full ideas: pick ingredients/spices; actions (dice, mix, chop, measure, crack eggs, fill muffin tray); stove and oven with adjustable heat and a skippable timer.

## Status
- Last updated: 2026-12-22
- Where we are: Round 3 (art cleanup, seasoning specks, Reset Kitchen in header, undoable) done. Round 2: detailed art, shelf pop-ups (fridge/pantry/spices), board dicing, bin, settings (hard mode, station names), undo, 10-point score with dish picture. Only eggs recipe.
- Decisions this round: station panels never add specific ingredients (butter is the exception in the pan); 10/10 only if the recipe is followed exactly, extras free.
- Round 4: clean-up mode (setting; reset disabled, wash at sink 5s, dirty after plating blocks cooking; washing unfinished food needs tossing first).
- Next steps: The player tries it; then tomato garlic pasta (sink), stir-fry + rice, oven + muffins.
