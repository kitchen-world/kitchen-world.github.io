// First visit (or after a factory reset): a welcome screen, then a guided tour. Enter moves on, Esc skips.
const startTutorial = (() => {
  const DONE = 'cooking-tutorial';
  const key = k => `<kbd>${k.toUpperCase()}</kbd>`;
  const keys = () => Object.entries(settings.keys).map(([place,k]) => `<span>${key(k)} ${place}</span>`).join('');
  const recipes = () => { recipeAt = 0; $('recipe').hidden = false; };
  // Each step sets up the screen, rings one thing and explains it.
  const STEPS = [
    {show:recipes, ring:'#recipe h2', title:'RECIPES', text:() => `This is the recipe book. Press ${key('r')} to open or close it any time. Click a dish, then <b>start cooking!</b> to see its ingredients and steps and get a score out of 10. Score 8 or more on scrambled eggs to unlock spaghetti and pancakes, then 8 on spaghetti for chili and 8 on pancakes for muffins.`},
    {show:() => shelf = 'pantry', ring:'#pop .shelf', title:'PANTRY', text:() => `Ingredients live on shelves like these. Pick one, then choose where it goes. The fridge works the same way.`},
    {show:() => station = 'stove', ring:'#panel .box', title:'STOVE', text:() => `Choose a heat, then watch and listen. Food keeps cooking while you are somewhere else, so it can burn.`},
    {show:() => station = 'stove', ring:'[data-a="skip"]', title:'TIMER', text:() => `Add time with <b>+30s</b>, <b>+1m</b> or <b>+5m</b>. Then <b>skip ▸▸</b> jumps straight to the end. The food really cooks for all of that time.`},
    {show:() => {}, title:'SHORTCUTS', text:() => `<span class="keylist">${keys()}</span>Press the same letter again to close. ${key('esc')} goes back to the kitchen, ${key('r')} is recipes and ${key('n')} resets. You can change the letters in Settings.`},
    {show:recipes, ring:'[data-a="begin:eggs"]', title:'YOUR FIRST DISH', text:() => `Time to cook. Start the <b>scrambled eggs</b> recipe.`, next:'start scrambled eggs'},
  ];
  // Once a controller has been used, the tour names its buttons (as currently set) instead of keys.
  const pad = job => `<kbd>${window.padName(job)}</kbd>`;
  const usingPad = () => !!window.padName?.('select');
  const controls = () => [['select','select'],['back','back'],['prev','last station'],['next','next station'],['food','food shelves'],['recipe','recipes'],
    ['tabPrev','pan / pot, last item'],['tabNext','timer, next item'],['skip','skip timer'],['music','music'],['undo','undo'],['settings','settings']]
    .map(([job,what]) => `<span>${pad(job)} ${what}</span>`).join('');
  const PADSTEPS = [
    {...STEPS[0], text:() => `This is the recipe book. Press ${pad('recipe')} to open or close it any time. Move with the <b>D-pad</b> or left stick and press ${pad('select')} on a dish, then <b>start cooking!</b> to get its steps and a score out of 10. Score 8 or more on scrambled eggs to unlock spaghetti and pancakes, then 8 on spaghetti for chili and 8 on pancakes for muffins.`},
    {...STEPS[1], text:() => `Press ${pad('food')} for the pantry, and again for the fridge and spice rack. Pick an ingredient with ${pad('select')}, then where it goes. ${pad('tabPrev')} and ${pad('tabNext')} move back along the shelves.`},
    {...STEPS[2], ring:'#panel .box:not([hidden])', text:() => `${pad('prev')} and ${pad('next')} move between stations. Choose a heat, then watch and listen: food can burn while you are away. ${pad('tabPrev')} swaps the pan and pot.`},
    {...STEPS[3], text:() => `${pad('tabNext')} jumps to the timer. Add time with <b>+30s</b>, <b>+1m</b> or <b>+5m</b>, then <b>skip ▸▸</b> (or ${pad('skip')}) jumps to the end. The food really cooks for all of that time.`},
    {show:() => {}, title:'CONTROLS', text:() => `<span class="keylist">${controls()}</span>The right stick scrolls. You can change the buttons in Settings.`},
    {...STEPS[5]},
  ];
  const shade = document.createElement('div'), card = document.createElement('div');
  shade.id = 'tutshade'; card.id = 'tut';
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-live', 'polite');
  let at = -1;   // -1 is the welcome screen

  function clear(){ station = shelf = null; $('recipe').hidden = true; $('card').hidden = true; document.querySelector('.ringed')?.classList.remove('ringed'); }
  function draw(){
    clear();
    const step = (usingPad() ? PADSTEPS : STEPS)[at];
    shade.className = step ? '' : 'welcome'; card.className = step ? '' : 'welcome';
    if(!step){
      render();
      card.innerHTML = `<h1>welcome to kitchen world!</h1><button type="button">begin tutorial</button><p>${usingPad() ? `press ${window.padName('select')} · ${window.padName('back')} to skip tutorial` : 'press enter · esc to skip tutorial'}</p>`;
    } else {
      step.show(); render();
      card.innerHTML = `<h2>${step.title} <small>${at+1}/${STEPS.length}</small></h2><p>${step.text()}</p><button type="button">${step.next || 'next'} ${usingPad() ? `(${window.padName('select')})` : '⏎'}</button> <small>${usingPad() ? window.padName('back') : 'esc'} to skip tutorial</small>`;
      const target = step.ring && document.querySelector(step.ring);
      if(target){
        target.classList.add('ringed');
        // move the card to the top if it would cover what it is talking about
        const place = () => { if(!target.isConnected || !card.isConnected) return;
          target.scrollIntoView({block:'center'}); card.className = '';
          card.className = target.getBoundingClientRect().bottom > innerHeight - card.offsetHeight - 24 ? 'top' : ''; };
        place(); setTimeout(place, 120);   // again once the screen has settled
      } else scrollTo(0, 0);
    }
    card.querySelector('button').onclick = next;
  }
  function finish(){
    localStorage.setItem(DONE, 'done');
    removeEventListener('keydown', onKey, true);
    shade.remove(); card.remove(); clear(); scrollTo(0, 0); render();
  }
  function next(){
    SFX.play('button');
    if(++at < STEPS.length) return draw();
    finish(); act('begin', ['eggs']);
  }
  // only Enter and Esc do anything during the tour; browser shortcuts still work
  function onKey(ev){
    if(ev.metaKey || ev.ctrlKey || ev.altKey || ev.key==='Tab') return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if(ev.repeat) return;
    if(ev.key==='Enter') next();
    else if(ev.key==='Escape') finish();
  }
  window.tutRedraw = () => { if(card.isConnected) draw(); };
  return function start(from=-1){
    at = from;
    document.activeElement?.blur();
    document.body.append(shade, card);
    addEventListener('keydown', onKey, true);
    draw();
  };
})();
if(!localStorage.getItem('cooking-tutorial')) startTutorial();
