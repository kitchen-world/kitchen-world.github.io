// Controller support and TV mode. A web page can't tell it is on a TV, so "auto" switches on
// as soon as a controller is used. Layout: kitchen on the left, open dashboard on the right.
(() => {
  const BUTTONS = ['A','B','X','Y','LB','RB','LT','RT','View','Menu','L stick','R stick','Up','Down','Left','Right','Home'];
  // what can be reprogrammed: [name in Settings, usual button]
  const JOBS = {select:['Select',0], back:['Go back',1], prev:['Previous station',4], next:['Next station',5],
    recipe:['Recipes',3], plate:['Plate it',2], skip:['Skip timer',7], undo:['Undo',8], settings:['Settings',9]};
  const ORDER = ['pantry','spices','board','bowl','sink','cupboard','stove','oven','bin','fridge'];   // left to right
  const WAYS = {12:[0,-1], 13:[0,1], 14:[-1,0], 15:[1,0]};
  settings.tv = settings.tv || 'auto';
  settings.pad = {...Object.fromEntries(Object.entries(JOBS).map(([j,[,b]])=>[j,b])), ...settings.pad};
  let used = false, chosen = null, at = null, waiting = null, before = {}, again = 0;
  const save = () => localStorage.setItem('cooking-settings', JSON.stringify(settings));
  const tvOn = () => settings.tv==='on' || (settings.tv==='auto' && used);

  const hint = document.createElement('p');
  hint.id = 'padhint'; document.querySelector('main').append(hint);
  function sync(){
    const on = tvOn(), dash = !!station || !!SHELVES[shelf], body = document.body.classList;
    body.toggle('tv', on); body.toggle('dash', on && dash);
    body.toggle('reading', on && !$('recipe').hidden); body.toggle('shelves', on && !!SHELVES[shelf]);
    if(on) document.body.style.setProperty('--top', document.querySelector('header').offsetHeight+'px');
    const b = j => `<b>${BUTTONS[settings.pad[j]]}</b>`;
    const text = used ? `${b('select')} select · ${b('back')} back · ${b('prev')}/${b('next')} station · ${b('recipe')} recipes · ${b('plate')} plate` : '';
    if(hint.last!==text) hint.innerHTML = hint.last = text;
  }
  const drawn = render;
  render = function(){ drawn(); sync(); mark(); };

  // ---- the highlight ----
  const shown = el => el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
  // whatever is on top is the only thing the highlight can reach
  function scope(){
    const tut = $('tut'); if(tut) return [tut];
    if(!$('log').hidden) return [$('log')];
    if(!$('card').hidden) return [$('card')];
    if(shelf && !SHELVES[shelf]) return [$('pop')];
    if(shelf) return [$('pop'), $('recipe')];
    return [document.querySelector('header'), $('set'), $('panel'), $('recipe')];
  }
  const targets = () => scope().flatMap(root => [...root.querySelectorAll('button:not([disabled]),a[href],input[type=checkbox],input[type=range]')]).filter(shown);
  const nameOf = el => [el.dataset.a, el.dataset.s, el.dataset.song, el.dataset.step, el.dataset.pad, el.textContent].join('|');
  const middle = el => { const r = el.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; };
  const nearest = (list, [x,y]) => list.reduce((a,el) => { const [ex,ey] = middle(el), d = Math.hypot(ex-x, ey-y); return !a || d<a[1] ? [el,d] : a; }, null)?.[0];
  function choose(el){
    chosen?.classList.remove('pad'); chosen = el;
    if(!el) return;
    el.classList.add('pad'); el.scrollIntoView({block:'nearest'}); at = {name:nameOf(el), spot:middle(el)};
  }
  // screens get redrawn after most presses, so find the same button again
  function mark(){
    if(!used) return;
    const list = targets();
    if(chosen && list.includes(chosen)){ chosen.classList.add('pad'); return; }
    choose(list.find(el=>nameOf(el)===at?.name) || (at ? nearest(list, at.spot) : list[0]));
  }
  // jump to the first useful thing on a dashboard
  function enter(){
    const list = targets(), inside = list.filter(el => el.closest('#panel,#pop') && !el.matches('.x'));
    choose(inside[0] || list[0]);
  }
  function move([dx,dy]){
    if(chosen?.type==='range' && dx){
      chosen.value = +chosen.value + dx;
      chosen.dispatchEvent(new Event('input',{bubbles:true})); chosen.dispatchEvent(new Event('change',{bubbles:true})); return;
    }
    if(!chosen) return mark();
    const [x,y] = middle(chosen);
    let best = null;
    for(const el of targets()){
      if(el===chosen) continue;
      const [ex,ey] = middle(el), along = (ex-x)*dx + (ey-y)*dy, across = Math.abs((ex-x)*dy) + Math.abs((ey-y)*dx);
      if(along>4 && (!best || along+across*2<best[1])) best = [el, along+across*2];
    }
    if(best) choose(best[0]);
  }

  // ---- the buttons ----
  const key = k => document.dispatchEvent(new KeyboardEvent('keydown', {key:k, bubbles:true}));
  const busy = () => $('tut') || !$('log').hidden || !$('card').hidden || (shelf && !SHELVES[shelf]);
  function hop(way){
    if(busy()) return;
    const here = ORDER.indexOf(SHELVES[shelf] ? shelf : station);
    const next = ORDER[here<0 ? (way>0?0:ORDER.length-1) : (here+way+ORDER.length)%ORDER.length];
    shelf = null; station = null; act('go', [next]); enter();
  }
  const DOES = {
    select: () => { if($('tut')) return key('Enter');
      if(!chosen || !targets().includes(chosen)) return mark();
      const was = station+shelf, did = chosen.dataset.a || ''; chosen.click();
      // then on to the next step: the start button, or where the ingredient should go
      const next = did.startsWith('choose:') ? $('recipe').querySelector('button.start')
        : did.startsWith('pick:') ? $('pop').querySelector('[data-a^="use:"],[data-a^="sp:"],[data-a^="measure:"].on,[data-a^="amt:"].on') : null;
      if(next) choose(next); else if(station+shelf!==was && (station||shelf)) enter(); },
    back: () => { if(!$('tut') && !busy() && !shelf && !station && !$('recipe').hidden){ act('recipe'); return mark(); }
      const was = SHELVES[shelf] ? shelf : station;
      key('Escape'); mark();
      // back in the kitchen, the highlight rests on the station you just left
      if(was && !station && !shelf) choose(document.querySelector(`.spot[data-a="go:${was}"]`)); },
    prev: () => hop(-1), next: () => hop(1),
    recipe: () => { if(busy()) return; act('recipe');
      // opening the recipes moves the highlight into them
      if(!$('recipe').hidden) choose($('recipe').querySelector('button.start, .cards button:not([disabled])') || chosen); else mark(); },
    plate: () => { if(busy() || shelf) return;
      const here = chosen?.closest('.box')?.querySelector('[data-a^="plate"]');
      (here || $('panel').querySelector('[data-a^="plate"]'))?.click(); },
    skip: () => { if(!busy()) act('skip'); },
    undo: () => { if(!$('tut')) act('undo'); },
    settings: () => { if($('tut') || !$('log').hidden) return;
      if(shelf==='settings') act('close'); else { $('recipe').hidden = true; $('card').hidden = true; act('settings'); enter(); } }
  };
  function scroll(amount){
    const box = !$('log').hidden ? $('log') : shelf==='settings' ? $('pop').querySelector('.box') : !$('recipe').hidden ? $('recipe')
      : shelf ? $('pop').querySelector('.shelf') : [chosen?.closest('#panel .box'), $('panel')].find(el => el && el.scrollHeight>el.clientHeight);
    if(box) box.scrollTop += amount;
  }
  function press(i){
    if(waiting){   // reprogramming: the next press takes the job, swapping if it was taken
      const other = Object.keys(JOBS).find(j=>settings.pad[j]===i);
      if(!WAYS[i] && i<16){ if(other) settings.pad[other] = settings.pad[waiting]; settings.pad[waiting] = i; save(); }
      waiting = null; return render();
    }
    if(typeof music!=='undefined' && music.paused && !paused) playMusic();
    const job = Object.keys(JOBS).find(j=>settings.pad[j]===i);
    if(WAYS[i]) move(WAYS[i]); else if(job) DOES[job]();
  }
  function poll(now){
    requestAnimationFrame(poll);
    const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
    if(!pad) return;
    const down = {}; pad.buttons.forEach((b,i) => { if(b.pressed) down[i] = true; });
    const [x=0, y=0, , turn=0] = pad.axes;
    if(Math.abs(x)>0.6 && Math.abs(x)>=Math.abs(y)) down[x<0?14:15] = true;
    else if(Math.abs(y)>0.6) down[y<0?12:13] = true;
    if(Math.abs(turn)>0.25) scroll(turn*12);
    for(const i in down){
      if(!before[i]){
        if(!used){ used = true; render(); if(!$('tut')) mark(); }
        again = now+380; press(+i);
      } else if(WAYS[i] && now>again){ again = now+130; move(WAYS[i]); }
    }
    before = down;
  }
  requestAnimationFrame(poll);
  // the mouse takes over again when it is used
  addEventListener('pointerdown', ev => { if(ev.isTrusted){ chosen?.classList.remove('pad'); chosen = null; at = null; } }, true);

  // ---- Settings ----
  window.tvSettings = () => '<h2>TV AND CONTROLLER</h2><p>TV mode: '
    + [['auto','auto'],['on','on'],['off','off']].map(([v,t]) => `<button data-pad="tv:${v}"${settings.tv===v?' class="on"':''}>${t}</button>`).join('')
    + '</p><p class="dim">Auto switches on when a controller is used. To change a button, pick it, then press the new one.</p><div class="keys">'
    + Object.entries(JOBS).map(([j,[t]]) => `<label><button data-pad="job:${j}">${waiting===j?'press...':BUTTONS[settings.pad[j]]}</button> ${t}</label>`).join('') + '</div>';
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-pad]'); if(!t) return;
    const [what, value] = t.dataset.pad.split(':');
    if(what==='tv'){ settings.tv = value; save(); } else waiting = waiting===value ? null : value;
    SFX.play('button'); render();
  });
  addEventListener('resize', sync);
  render();
})();
