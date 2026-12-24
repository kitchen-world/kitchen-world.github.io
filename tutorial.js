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
    {show:() => station = 'stove', ring:'[data-a="skip"]', title:'TIMER', text:() => `Add time with <b>+30s</b> or <b>+1m</b>. Then <b>skip ▸▸</b> jumps straight to the end. The food really cooks for all of that time.`},
    {show:() => {}, title:'SHORTCUTS', text:() => `<span class="keylist">${keys()}</span>Press the same letter again to close. ${key('esc')} goes back to the kitchen, ${key('r')} is recipes and ${key('n')} resets. You can change the letters in Settings.`},
    {show:recipes, ring:'[data-a="begin:eggs"]', title:'YOUR FIRST DISH', text:() => `Time to cook. Start the <b>scrambled eggs</b> recipe.`, next:'start scrambled eggs'},
  ];
  const shade = document.createElement('div'), card = document.createElement('div');
  shade.id = 'tutshade'; card.id = 'tut';
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-live', 'polite');
  let at = -1;   // -1 is the welcome screen

  function clear(){ station = shelf = null; $('recipe').hidden = true; $('card').hidden = true; document.querySelector('.ringed')?.classList.remove('ringed'); }
  function draw(){
    clear();
    const step = STEPS[at];
    shade.className = step ? '' : 'welcome'; card.className = step ? '' : 'welcome';
    if(!step){
      render();
      card.innerHTML = '<h1>welcome to kitchen world!</h1><button type="button">begin tutorial</button><p>press enter · esc to skip tutorial</p>';
    } else {
      step.show(); render();
      card.innerHTML = `<h2>${step.title} <small>${at+1}/${STEPS.length}</small></h2><p>${step.text()}</p><button type="button">${step.next || 'next'} ⏎</button> <small>esc to skip tutorial</small>`;
      const target = step.ring && document.querySelector(step.ring);
      if(target){
        target.classList.add('ringed'); target.scrollIntoView({block:'center'});
        // move the card to the top if it would cover what it is talking about
        card.className = target.getBoundingClientRect().bottom > innerHeight - card.offsetHeight - 24 ? 'top' : '';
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
  return function start(from=-1){
    at = from;
    document.activeElement?.blur();
    document.body.append(shade, card);
    addEventListener('keydown', onKey, true);
    draw();
  };
})();
if(!localStorage.getItem('cooking-tutorial')) startTutorial();
