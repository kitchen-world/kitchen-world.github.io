# Kitchen World

Singleplayer retro-themed browser cooking simulator (like the Ground app). Goal: learn how to cook for real, and be a fun game.

## Key files
- `index.html`, `style.css` (Ground palette), `art.js` (all pixel art, drawn in code with black outlines)
- `sim.js`: heat/time food model and scoring (scorePasta, scoreEggs, scorePancakes); `data.js`: spices, recipes, source links
- `game.js`: stations, actions, plating, shortcuts, settings; `soundFor`/`soundscape` map actions to sounds
- `tutorial.js`: welcome screen + Enter-driven tour, shown until localStorage `cooking-tutorial` is set
- `sounds.js` plays `sfx/` (score jingle is code); `volumes.js`: per-sound levels

## How to run
- `python3 -m http.server 8766 --bind 127.0.0.1` in this folder, open http://127.0.0.1:8766/ (sounds don't load from a double-click).

## Publishing
- Live: https://kitchen-world.github.io (public repo kitchen-world/kitchen-world.github.io, GitHub Pages from main).
- Change locally, let the user check it, then commit + `git push` only when they say publish. Then confirm live files match (can take a few minutes).
- Keep real names and personal details out of files and commits (git config is set to the username).

## Decisions
- Front-on pixel kitchen; stations open close-up panels. Recipe tab closed by default, no "why". Fun and realistic with grace.
- Strict scoring: only a started recipe's dish plated from the pan is scored; extra butter is free up to 4 tbsp.
- "plate it" is yellow and shows only where there is food (pan, pot, bowl; never the cutting board).
- Eggs open from the start; 8/10 on eggs unlocks spaghetti and pancakes; 8/10 on spaghetti unlocks chili and stir-fry, 8/10 on pancakes unlocks muffins (`NEEDS` in game.js).
- Secret (keep out of the recipe tab and public changelog): chips on unflipped pancakes, all six, gives +1 (11/10).
- Night outside the window follows an estimate of sunset (`isNight` in art.js), no location prompt and no setting.
- Secret, keep out of the game text and changelog: shift + UUU! in the open kitchen unlocks all recipes.
- `volumes.js` holds the user's locked levels: never reset or rescale them. Sound Lab was removed at their request.
- Settings has 0-10 sliders for effects (6 = as balanced) and music, plus a set list (`SONGS` in game.js: file, name, loudness level).
- Browsers may block music until the first click or key; the user rejected a start screen for this.

## Changelog
- A full-screen page inside `index.html` (`#log`, opened from Settings), so music keeps playing. On every publish add a `<section>` with version and date, newest first. Middle number = new features, last = small fixes.
- The user dropped the Craft doc: its public page showed their name.

## Status
- Last updated: 2026-12-26
- Where we are: 1.11.0 is published. 1.12.0 (controller and TV mode, `tv.js`) is published; 1.12.1 (TV layout B) is published; user is unsure about B. 1.14.0 is published. 1.16.1 is published (all connected controllers, controller tutorial, Settings tabs on LT/RT, pan/pot tabs, fixed-size stove art, +5m, later nightfall). A dropped 1.13.1 layout is in git stash. TV mode is auto only; button remapping (`settings.buttons`) shows in Settings once a controller is used. Layout A is in the 1.12.0 commit if they want it back. The user's TV runs a custom OS that loads the website: 960x540 window, 8BitDo standard gamepad.
- Next steps: playtest feedback. No sound yet for pancake flip or unlock. Visitor counting set aside for later.
